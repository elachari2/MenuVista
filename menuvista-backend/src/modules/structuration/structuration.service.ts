import { Injectable } from '@nestjs/common';
import { logger } from '../../common/utils/logger';
import type {
  ParsedCategorie,
  ParsedPlat,
  StructurationResult,
  StructurationStats,
} from './interfaces/structuration.interface';

/**
 * Service de structuration du texte OCR brut.
 *
 * Prend en entrée le texte brut extrait par Tesseract et produit
 * un tableau structuré de catégories + plats via regex et heuristiques.
 *
 * Heuristiques de détection :
 * - **Catégorie** : ligne en MAJUSCULES, ligne suivie de tirets/underscores,
 *   ligne courte sans prix, ou ligne précédée d'une ligne vide.
 * - **Plat** : ligne contenant un nom + un prix (regex sur DH, MAD, €, DA, chiffres en fin de ligne).
 * - **Incertitude** : prix absent → 'prix_manquant', caractères OCR bruités → 'ligne_bruitee'.
 */
@Injectable()
export class StructurationService {
  // ─── Regex Patterns ──────────────────────────────────────────────────────

  /**
   * Regex pour extraire un plat avec prix.
   * Capture : (nom) ... (prix) (devise optionnelle)
   *
   * Exemples matchés :
   *   "Couscous Royal ........ 85 DH"
   *   "Salade César          12,50€"
   *   "Tajine poulet 45"
   *   "Harira ---- 15 MAD"
   *   "Burger classique...........55.00 DA"
   */
  private readonly PRIX_REGEX =
    /^(.+?)\s*[.\-–—_]{0,50}\s+(\d{1,6}[.,]\d{1,2}|\d{1,6})\s*(DH|MAD|€|EUR|DA|DNT|TND)?\s*$/i;

  /**
   * Regex pour détecter un séparateur visuel (ligne de tirets, underscores, etc.)
   * qui précède souvent un titre de catégorie.
   */
  private readonly SEPARATEUR_REGEX = /^[\s\-–—_=*.#~]{3,}$/;

  /**
   * Regex pour détecter les lignes trop bruitées par l'OCR.
   * Plus de 30% de caractères spéciaux non-alphanumériques → bruité.
   */
  private readonly BRUIT_REGEX = /[^a-zA-Z0-9àâäéèêëïîôùûüÿçÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ\u0600-\u06FF\s.,;:!?'\-–—€()\/\d]/g;

  /**
   * Regex pour détecter les lignes en MAJUSCULES (potentielle catégorie).
   * Au moins 2 lettres majuscules consécutives, pas de minuscules.
   */
  private readonly MAJUSCULES_REGEX = /^[^a-zàâäéèêëïîôùûüÿç]*[A-ZÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ]{2,}[^a-zàâäéèêëïîôùûüÿç]*$/;

  // ─── Public API ──────────────────────────────────────────────────────────

  /**
   * Transforme le texte OCR brut en structure exploitable.
   *
   * @param ocrRawText Texte brut extrait par Tesseract
   * @returns Résultat structuré avec catégories, plats et statistiques
   */
  parse(ocrRawText: string): StructurationResult {
    if (!ocrRawText || ocrRawText.trim().length === 0) {
      logger.warn('Texte OCR vide fourni au service de structuration');
      return {
        categories: [],
        stats: this.buildStats([], 0, 0, 0),
      };
    }

    const lignes = ocrRawText.split(/\r?\n/);
    const categories: ParsedCategorie[] = [];
    let categorieActuelle: ParsedCategorie | null = null;

    let totalLignesIgnorees = 0;
    let totalLignesBruitees = 0;

    for (let i = 0; i < lignes.length; i++) {
      const ligneBrute = lignes[i];
      const ligne = ligneBrute.trim();

      // ── Ligne vide → séparateur naturel de section ──
      if (ligne.length === 0) {
        continue;
      }

      // ── Séparateur visuel (------, ======, ******) ──
      if (this.estSeparateur(ligne)) {
        totalLignesIgnorees++;
        continue;
      }

      // ── Ligne trop bruitée par l'OCR ──
      if (this.estLigneBruitee(ligne)) {
        totalLignesBruitees++;

        // On essaie quand même d'extraire un plat avec prix
        const platBruite = this.extrairePlat(ligne);
        if (platBruite) {
          platBruite.incertitude = 'ligne_bruitee';
          if (categorieActuelle) {
            categorieActuelle.plats.push(platBruite);
          } else {
            // Pas encore de catégorie → créer "Sans catégorie"
            categorieActuelle = { nom: 'Sans catégorie', plats: [platBruite] };
            categories.push(categorieActuelle);
          }
        } else {
          totalLignesIgnorees++;
        }
        continue;
      }

      // ── Essayer d'extraire un plat (nom + prix) ──
      const plat = this.extrairePlat(ligne);
      if (plat) {
        if (!categorieActuelle) {
          // Aucune catégorie détectée avant ce plat → créer "Sans catégorie"
          categorieActuelle = { nom: 'Sans catégorie', plats: [] };
          categories.push(categorieActuelle);
        }
        categorieActuelle.plats.push(plat);
        continue;
      }

      // ── Détecter si la ligne est une catégorie ──
      if (this.estCategorie(ligne, lignes, i)) {
        categorieActuelle = { nom: this.nettoyerNomCategorie(ligne), plats: [] };
        categories.push(categorieActuelle);
        continue;
      }

      // ── Ligne restante : probablement un plat sans prix ──
      if (ligne.length >= 3) {
        const platSansPrix: ParsedPlat = {
          nom: ligne,
          prix: null,
          incertitude: 'prix_manquant',
        };
        if (!categorieActuelle) {
          categorieActuelle = { nom: 'Sans catégorie', plats: [] };
          categories.push(categorieActuelle);
        }
        categorieActuelle.plats.push(platSansPrix);
      } else {
        totalLignesIgnorees++;
      }
    }

    // Supprimer les catégories vides
    const categoriesFiltrees = categories.filter((c) => c.plats.length > 0);

    const stats = this.buildStats(
      categoriesFiltrees,
      lignes.length,
      totalLignesIgnorees,
      totalLignesBruitees,
    );

    logger.info('Structuration terminée', {
      totalCategories: stats.totalCategories,
      totalPlats: stats.totalPlats,
      platsAvecPrix: stats.platsAvecPrix,
      platsSansPrix: stats.platsSansPrix,
      lignesBruitees: stats.lignesBruitees,
    });

    return { categories: categoriesFiltrees, stats };
  }

  // ─── Détection de catégories ─────────────────────────────────────────────

  /**
   * Détermine si une ligne est un titre de catégorie via heuristiques :
   * 1. Ligne en MAJUSCULES (ex: "ENTRÉES", "PLATS PRINCIPAUX")
   * 2. Ligne suivie d'un séparateur (------)
   * 3. Ligne courte (< 40 car) sans prix et sans chiffres
   * 4. Ligne précédée d'une ligne vide et courte
   */
  private estCategorie(ligne: string, lignes: string[], index: number): boolean {
    // Trop longue pour être un titre de catégorie
    if (ligne.length > 60) return false;

    // 1. Ligne en MAJUSCULES (au moins 2 lettres)
    if (this.MAJUSCULES_REGEX.test(ligne) && ligne.length >= 2) {
      return true;
    }

    // 2. Ligne suivie d'un séparateur visuel
    if (index + 1 < lignes.length && this.estSeparateur(lignes[index + 1].trim())) {
      return true;
    }

    // 3. Ligne courte sans chiffres (pas un plat)
    if (ligne.length <= 35 && !/\d/.test(ligne)) {
      // Vérifier qu'elle est précédée d'une ligne vide ou est la première ligne
      const lignePrecedente = index > 0 ? lignes[index - 1].trim() : '';
      if (index === 0 || lignePrecedente.length === 0 || this.estSeparateur(lignePrecedente)) {
        return true;
      }
    }

    return false;
  }

  // ─── Extraction de plats ─────────────────────────────────────────────────

  /**
   * Tente d'extraire un plat (nom + prix) depuis une ligne.
   * Retourne null si la ligne ne correspond pas au pattern d'un plat.
   */
  private extrairePlat(ligne: string): ParsedPlat | null {
    const match = ligne.match(this.PRIX_REGEX);
    if (!match) return null;

    const nom = match[1].trim();
    const prixStr = match[2].replace(',', '.');
    const prix = parseFloat(prixStr);

    // Nom trop court ou prix aberrant → ignorer
    if (nom.length < 2 || isNaN(prix)) return null;

    return {
      nom,
      prix,
    };
  }

  // ─── Détection de bruit OCR ──────────────────────────────────────────────

  /**
   * Vérifie si une ligne contient trop de caractères « bruits » OCR.
   * Seuil : > 30% de caractères spéciaux non reconnus.
   */
  private estLigneBruitee(ligne: string): boolean {
    if (ligne.length < 3) return false;

    const matches = ligne.match(this.BRUIT_REGEX);
    if (!matches) return false;

    const ratio = matches.length / ligne.length;
    return ratio > 0.3;
  }

  /** Vérifie si une ligne est un séparateur visuel. */
  private estSeparateur(ligne: string): boolean {
    return this.SEPARATEUR_REGEX.test(ligne);
  }

  // ─── Nettoyage ───────────────────────────────────────────────────────────

  /**
   * Nettoie le nom d'une catégorie :
   * - Supprime les caractères décoratifs (tirets, étoiles, etc.)
   * - Normalise les espaces
   */
  private nettoyerNomCategorie(ligne: string): string {
    return ligne
      .replace(/^[\s\-–—_=*.#~:]+/, '')
      .replace(/[\s\-–—_=*.#~:]+$/, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  // ─── Statistiques ────────────────────────────────────────────────────────

  private buildStats(
    categories: ParsedCategorie[],
    totalLignes: number,
    lignesIgnorees: number,
    lignesBruitees: number,
  ): StructurationStats {
    let totalPlats = 0;
    let platsAvecPrix = 0;
    let platsSansPrix = 0;

    for (const cat of categories) {
      totalPlats += cat.plats.length;
      for (const plat of cat.plats) {
        if (plat.prix !== null) {
          platsAvecPrix++;
        } else {
          platsSansPrix++;
        }
      }
    }

    return {
      totalLignes,
      totalCategories: categories.length,
      totalPlats,
      platsAvecPrix,
      platsSansPrix,
      lignesIgnorees,
      lignesBruitees,
    };
  }
}
