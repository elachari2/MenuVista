import { Injectable, Logger } from '@nestjs/common';
import { logger } from '../../common/utils/logger';

export interface DetectedPrix {
  prix: number;
  position: number;
  rawMatch: string;
  devise?: string;
}

export interface CleanTextStats {
  mots: number;
  lignes: number;
  caracteres: number;
}

export interface CleanTextResult {
  cleaned: string;
  stats: CleanTextStats;
}

/**
 * Service de prétraitement et nettoyage du texte OCR avant structuration (Ticket S2-02)
 */
@Injectable()
export class OcrPreprocessorService {
  private readonly nestLogger = new Logger(OcrPreprocessorService.name);

  /**
   * Nettoyage du texte OCR pour corriger les noms de plats bruités.
   * Retourne un objet { cleaned, stats }.
   */
  cleanText(rawText: string): CleanTextResult {
    if (!rawText) {
      return {
        cleaned: '',
        stats: { mots: 0, lignes: 0, caracteres: 0 },
      };
    }

    let cleaned = rawText;

    // 1. Supprimer les caractères parasites
    cleaned = this.removeParasiteCharacters(cleaned);

    // 2. Correction des noms de plats bruités
    cleaned = this.correctDishNames(cleaned);

    // 3. Normalisation des espaces
    cleaned = this.normalizeWhitespace(cleaned);

    // 4. Statistiques
    const stats = this.computeStats(cleaned);

    logger.debug('Nettoyage OCR terminé', {
      originalLength: rawText.length,
      cleanedLength: cleaned.length,
      stats,
    });

    return { cleaned, stats };
  }

  private removeParasiteCharacters(text: string): string {
    return text
      // Points de suspension et séparateurs répétitifs
      .replace(/\.{3,}/g, ' ')
      .replace(/[.\-–—_~*=#]{3,}/g, ' ')
      .replace(/(.)\1{4,}/g, '$1')
      .replace(/[•·●○◆◇▪▫□■→⇒↦⟶➡️]+/g, ' ')
      // Numéros de téléphone, adresses, codes WiFi, mentions légales
      .replace(/\b(?:ice|siret|rc|tva|taxe|vat)\s*[:.]?\s*\d{5,}\b/gi, ' ')
      .replace(/\b(?:tél|tel|phone|mobile|fax)\s*[:.]?\s*[\d\s+\-().]{6,}\b/gi, ' ')
      .replace(/\b(?:wifi|pass|password|service\s+non\s+compris|prix\s+nets?)\b/gi, ' ')
      .replace(/\b[A-Za-z\u0600-\u06FF]{1,3}\d{5,}\b/g, ' ')
      .trim();
  }

  /**
   * Correction des noms de plats bruités.
   * Exemple: "Fish and chips. Tee ET NASA vd" → "Fish and chips"
   */
  private correctDishNames(text: string): string {
    return text
      .split('\n')
      .map((line) => {
        if (line.includes('.') && line.split('.').length > 1) {
          const parts = line.split('.');
          const head = parts[0].trim();
          // Si la première partie est un texte significatif non numérique, la conserver
          if (head.length >= 2 && !/^\d+$/.test(head)) {
            return head;
          }
        }
        return line;
      })
      .join('\n');
  }

  private normalizeWhitespace(text: string): string {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join('\n');
  }

  private computeStats(text: string): CleanTextStats {
    const words = text.split(/\s+/).filter((w) => w.length > 0);
    const lines = text.split('\n').filter((l) => l.trim().length > 0);
    return {
      mots: words.length,
      lignes: lines.length,
      caracteres: text.length,
    };
  }

  /**
   * Détecte et extrait les prix via expressions régulières.
   */
  detectPrix(text: string): DetectedPrix[] {
    if (!text) return [];

    const regex =
      /(?:(?:Dhs?|MAD|DH|€|EUR|DA|DNT|TND|AED|USD|SAR|QAR|KWD|BHD|OMR|\$|£|GBP)\.?\s*)?(\d{1,4}(?:\s*[.,]\s*\d{1,2})?)\s*(?:Dhs?|MAD|DH|€|EUR|DA|DNT|TND|AED|USD|SAR|QAR|KWD|BHD|OMR|\$|£|GBP)?/gi;
    const matches: DetectedPrix[] = [];
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (!match[1]) continue;

      const subTextAfterMatch = text.slice(match.index + match[0].length);
      const isArticleCode =
        /^\.\s+[A-Za-z\u0600-\u06FF]/.test(subTextAfterMatch) &&
        !/€|\$|£|MAD|DH|EUR|AED/i.test(match[0]);
      if (isArticleCode) continue;

      const prixStr = match[1].replace(/\s*([.,])\s*/g, '.');
      const prixVal = parseFloat(prixStr);
      if (!isNaN(prixVal) && prixVal >= 0.1 && prixVal <= 50000) {
        matches.push({
          prix: prixVal,
          position: match.index,
          rawMatch: match[0],
          devise: 'MAD',
        });
      }
    }

    return matches;
  }
}
