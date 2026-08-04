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
 */
@Injectable()
export class StructurationService {
  private static readonly DEVISES =
    'DH|MAD|€|EUR|DA|DNT|TND|AED|USD|SAR|QAR|KWD|BHD|OMR|\\$|£|GBP';

  private static readonly PRIX_NUM =
    '\\d{1,6}(?:\\s*[.,]\\s*\\d{1,2})?(?:\\s*\\/\\s*\\d{1,6}(?:\\s*[.,]\\s*\\d{1,2})?)?';

  /** Nom suivi d'un séparateur visuel puis d'un prix en fin de ligne. */
  private readonly PRIX_FIN_REGEX = new RegExp(
    `^(.+?)\\s*[.\\-–—_\\t]{0,50}\\s+(${StructurationService.PRIX_NUM})\\s*(${StructurationService.DEVISES})?\\s*$`,
    'i',
  );

  /** Prix (et devise optionnelle) en début de ligne, suivi du nom. */
  private readonly PRIX_DEBUT_REGEX = new RegExp(
    `^(${StructurationService.PRIX_NUM})\\s*(${StructurationService.DEVISES})?\\s+(.+)$`,
    'i',
  );

  /** Devise en préfixe : "AED. 14/27 SHAWARMA PLATE". */
  private readonly PRIX_PREFIX_REGEX = new RegExp(
    `^(${StructurationService.DEVISES})\\.?\\s+(${StructurationService.PRIX_NUM})\\s+(.+)$`,
    'i',
  );

  /** Code article : "315. SHAWARMA 7.00". */
  private readonly PRIX_CODE_REGEX = new RegExp(
    `^(\\d+)\\.\\s+(.+?)\\s+(${StructurationService.PRIX_NUM})\\s*(${StructurationService.DEVISES})?\\s*$`,
    'i',
  );

  private readonly SEPARATEUR_REGEX = /^[\s\-–—_=*.#~]{3,}$/;

  private readonly BRUIT_REGEX =
    /[^a-zA-Z0-9àâäéèêëïîôùûüÿçÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ\u0600-\u06FF\s.,;:!?'\-–—€$£()\/\t\d]/g;

  private readonly MAJUSCULES_REGEX =
    /^[^a-zàâäéèêëïîôùûüÿç]*[A-ZÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ]{2,}[^a-zàâäéèêëïîôùûüÿç]*$/;

  private readonly MOTS_CATEGORIE =
    /^(?:entr[eé]es?(?:\s+pour\s+patienter)?|starters?|mains?|plats?(?:\s+principaux)?|desserts?|boissons?|drinks?|beverages?|menu|salades?|sandwiches?|shawarma|paratha(?:\s+sandwiches)?|grillades?|grills?|pizzas?|pastas?|pâtes(?:\s+et\s+risottos)?|soupes?|soups?|breakfast|brunch|specials?|cocktails?|vins?|fromages?|assiettes?|tagines?|couscous|tapas|sides|poissons?|seafood|viandes?(?:\s+matur[eé]es(?:\s+qualit[eé]\s+extra)?)?|sauces(?:,\s*jus)?(?:\s*&\s*garnitures)?|burger|coffee(?:\s+specialties)?|not\s+coffee|a\s+cheeky\s+bite|fancy\s+something\s+extra|المقبلات|الأطباق(?:\s+الرئيسية)?|أطباق(?:\s+رئيسية)?|السلطات|المشروبات|الحلويات|المشويات|بيتزا|السندويشات|الوجبات|شاورما|طواجن)$/i;

  private readonly MOTS_OPTION =
    /garniture|accompagnement|sauce\s+au|au\s+choix|servi\s+avec|suppl[eé]ment|option|inclus/i;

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

      if (ligne.length === 0) {
        continue;
      }

      if (this.estSeparateur(ligne)) {
        totalLignesIgnorees++;
        continue;
      }

      if (this.estLigneBruitee(ligne)) {
        totalLignesBruitees++;
        const platBruite = this.extrairePlat(ligne);
        if (platBruite) {
          platBruite.incertitude = 'ligne_bruitee';
          if (categorieActuelle) {
            categorieActuelle.plats.push(platBruite);
          } else {
            categorieActuelle = { nom: 'Sans catégorie', plats: [platBruite] };
            categories.push(categorieActuelle);
          }
        } else {
          totalLignesIgnorees++;
        }
        continue;
      }

      if (this.estCategorie(ligne, lignes, i)) {
        categorieActuelle = { nom: this.nettoyerNomCategorie(ligne), plats: [] };
        categories.push(categorieActuelle);
        continue;
      }

      const plat = this.extrairePlat(ligne);
      if (plat && plat.prix !== null) {
        if (!categorieActuelle) {
          categorieActuelle = { nom: 'Sans catégorie', plats: [] };
          categories.push(categorieActuelle);
        }
        categorieActuelle.plats.push(plat);
        continue;
      }

      // Lookahead: Si la ligne actuelle n'a pas de prix mais que la ligne suivante est un PRIX ISOLÉ (ex: "14.50 DH" ou "15")
      if (i + 1 < lignes.length && !this.estCategorie(lignes[i + 1].trim(), lignes, i + 1)) {
        const ligneSuivante = lignes[i + 1].trim();
        const isStandalonePrice = /^(?:(?:Dhs?|MAD|DH|€|EUR|DA|DNT|TND|AED|USD|SAR|QAR|KWD|BHD|OMR|\$|£|GBP)\.?\s*)?\d{1,4}(?:[.,]\d{1,2})?\s*(?:Dhs?|MAD|DH|€|EUR|DA|DNT|TND|AED|USD|SAR|QAR|KWD|BHD|OMR|\$|£|GBP)?$/i.test(ligneSuivante);
        if (isStandalonePrice) {
          const combinedPlat = this.extrairePlat(`${ligne} ${ligneSuivante}`);
          if (combinedPlat && combinedPlat.prix !== null) {
            if (!categorieActuelle) {
              categorieActuelle = { nom: 'Sans catégorie', plats: [] };
              categories.push(categorieActuelle);
            }
            categorieActuelle.plats.push(combinedPlat);
            i++; // Consommer la ligne suivante (prix)
            continue;
          }
        }
      }

      if (plat) {
        if (!categorieActuelle) {
          categorieActuelle = { nom: 'Sans catégorie', plats: [] };
          categories.push(categorieActuelle);
        }
        categorieActuelle.plats.push(plat);
        continue;
      }

      if (ligne.length >= 3) {
        const platSansPrix: ParsedPlat = {
          nom: this.nettoyerNomPlat(ligne),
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

  /** Détecte la devise dominante dans le texte OCR brut. */
  detectDevise(ocrRawText: string): string {
    const scores: Record<string, number> = {
      AED: 0,
      DH: 0,
      EUR: 0,
      USD: 0,
      SAR: 0,
      TND: 0,
      DNT: 0,
      DA: 0,
    };

    const patterns: Array<{ re: RegExp; code: string; weight?: number }> = [
      { re: /\bAED\b/gi, code: 'AED' },
      { re: /\bSAR\b/gi, code: 'SAR' },
      { re: /\bUSD\b|\$/g, code: 'USD' },
      { re: /\bEUR\b|€/g, code: 'EUR' },
      { re: /\bMAD\b|\bDH\b/gi, code: 'DH' },
      { re: /\bTND\b/gi, code: 'TND' },
      { re: /\bDNT\b/gi, code: 'DNT' },
      { re: /\bDA\b/gi, code: 'DA', weight: 0.5 },
    ];

    for (const { re, code, weight = 1 } of patterns) {
      const matches = ocrRawText.match(re);
      if (matches) {
        scores[code] += matches.length * weight;
      }
    }

    const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    return best && best[1] > 0 ? best[0] : 'DH';
  }

  private estCategorie(ligne: string, lignes: string[], index: number): boolean {
    if (ligne.length > 50) return false;

    if (this.MOTS_OPTION.test(ligne)) return false;

    if (this.extrairePlat(ligne)) return false;

    if (this.MOTS_CATEGORIE.test(ligne)) {
      return true;
    }

    if (this.MAJUSCULES_REGEX.test(ligne) && ligne.length >= 3 && ligne.length <= 40) {
      const ligneSuivante =
        index + 1 < lignes.length ? lignes[index + 1].trim() : '';
      if (
        ligneSuivante.length === 0 ||
        this.estSeparateur(ligneSuivante) ||
        this.extrairePlat(ligneSuivante) !== null
      ) {
        return true;
      }
    }

    if (index + 1 < lignes.length && this.estSeparateur(lignes[index + 1].trim())) {
      return true;
    }

    if (ligne.endsWith(':') && ligne.length <= 40) {
      return true;
    }

    return false;
  }

  private extrairePlat(ligne: string): ParsedPlat | null {
    const attempts: Array<{ nom: string; prixRaw: string }> = [];

    const fin = ligne.match(this.PRIX_FIN_REGEX);
    if (fin) attempts.push({ nom: fin[1], prixRaw: fin[2] });

    const debut = ligne.match(this.PRIX_DEBUT_REGEX);
    if (debut) attempts.push({ nom: debut[3], prixRaw: debut[1] });

    const prefix = ligne.match(this.PRIX_PREFIX_REGEX);
    if (prefix) attempts.push({ nom: prefix[3], prixRaw: prefix[2] });

    const code = ligne.match(this.PRIX_CODE_REGEX);
    if (code) attempts.push({ nom: code[2], prixRaw: code[3] });

    for (const attempt of attempts) {
      const nom = this.nettoyerNomPlat(attempt.nom);
      const prix = this.parsePrix(attempt.prixRaw);
      if (nom.length >= 2 && prix !== null) {
        return { nom, prix };
      }
    }

    // Fallback: Recherche de prix + devise n'importe où dans la ligne
    const inlinePrixMatch = ligne.match(
      /(?:(?:DHS?|MAD|€|EUR|DA|DNT|TND|AED|USD|SAR|QAR|KWD|BHD|OMR|\$|£|GBP)\.?\s*)?(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:DHS?|MAD|€|EUR|DA|DNT|TND|AED|USD|SAR|QAR|KWD|BHD|OMR|\$|£|GBP)/i,
    );

    if (inlinePrixMatch) {
      const prixRaw = inlinePrixMatch[1] || inlinePrixMatch[2];
      const prix = this.parsePrix(prixRaw);
      if (prix !== null) {
        const nomNettoyé = this.nettoyerNomPlat(
          ligne
            .replace(inlinePrixMatch[0], ' ')
            .replace(/\b\d{5,10}\b/g, ' ') // Supprimer numéros de série / codes-barres
            .replace(/\b\d+\s*gr\b/gi, ' '),
        );
        if (nomNettoyé.length >= 2) {
          return { nom: nomNettoyé, prix };
        }
      }
    }

    return null;
  }

  private parsePrix(prixStr: string): number | null {
    const firstPart = prixStr
      .split('/')[0]
      .trim()
      .replace(/\s*([.,])\s*/g, '.')
      .replace(',', '.');
    const prix = parseFloat(firstPart);
    if (isNaN(prix) || prix < 0.1 || prix > 50000) return null;
    return prix;
  }

  private nettoyerNomPlat(nom: string): string {
    let cleaned = nom
      .replace(/^\d{1,4}\.\s*/, '')
      .replace(/^\d{2,4}\s+/, '')
      .replace(/\b\d{5,10}\b/g, '') // Supprimer codes-barres/numéros longs
      .replace(/(?:^|\s)(?:DHS?|MAD|EUR|€|USD|AED|SAR)(?=$|\s)/gi, ' ')
      .replace(/^[\s\-–—_.*#~:;,"']+|[\s\-–—_.*#~:;,"']+$/g, '')
      .replace(/^[^\w\sÀ-ÿ\u0600-\u06FF]+/g, '') // Nettoyer symboles/bruit en début
      .replace(/\s{2,}/g, ' ')
      .trim();

    // Si le nom du plat contient du texte latin significatif, éliminer le bruit OCR à la fin (ex: "laf", "لاف", "ref")
    if (/[a-zA-ZÀ-ÿ]{4,}/.test(cleaned)) {
      cleaned = cleaned
        .replace(/[\s\-_]+[\u0600-\u06FF]{1,5}$/g, '')
        .replace(/[\s\-_]+[a-zA-Z]{1,3}$/gi, (match) => {
          const w = match.trim().toLowerCase();
          if (['laf', 'ref', 'code', 'nf', 'af', 'no'].includes(w)) return '';
          return match;
        })
        .replace(/[\u0600-\u06FF]{1,3}$/g, '')
        .trim();
    }

    return cleaned;
  }

  private estLigneBruitee(ligne: string): boolean {
    if (ligne.length < 3) return false;

    const matches = ligne.match(this.BRUIT_REGEX);
    if (!matches) return false;

    return matches.length / ligne.length > 0.3;
  }

  private estSeparateur(ligne: string): boolean {
    return this.SEPARATEUR_REGEX.test(ligne);
  }

  private nettoyerNomCategorie(ligne: string): string {
    return ligne
      .replace(/^[\s\-–—_=*.#~:]+/, '')
      .replace(/[\s\-–—_=*.#~:]+$/, '')
      .replace(/^[^\w\sÀ-ÿ\u0600-\u06FF]+/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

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
        if (plat.prix !== null) platsAvecPrix++;
        else platsSansPrix++;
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
