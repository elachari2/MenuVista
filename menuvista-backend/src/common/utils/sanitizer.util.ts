import { logger } from './logger';

const ARABIC_REGEX = /[\u0600-\u06FF]/;
const LATIN_REGEX = /[a-zA-ZÀ-ÿ]/;

/**
 * Détecte si un texte est du bruit OCR/LLM (téléphone, adresse, mention légale, code-barres, etc.)
 */
export function isGarbageText(str: string): boolean {
  if (!str) return true;
  const cleaned = str.trim();
  if (cleaned.length < 2) return true;

  // Purement numérique ou symboles
  if (/^[0-9\s\-–—_.*#~:;,"'/()\\]+$/.test(cleaned)) return true;

  const lower = cleaned.toLowerCase();

  // Bruit connu et scories OCR
  if (['laf', 'ref', 'code', 'pag 1', 'page 1', 'undefined', 'null'].includes(lower)) {
    return true;
  }

  // Mentions d'adresses, téléphones, wifi, taxes, SIRET, ICE
  if (
    /\b(?:ice|siret|rc|tva|taxe|vat)\s*[:.]?\s*\d{5,}\b/i.test(cleaned) ||
    /\b(?:tél|tel|phone|mobile|fax)\s*[:.]?\s*[\d\s+\-().]{6,}\b/i.test(cleaned) ||
    /\b(?:wifi|pass|password)\b/i.test(cleaned) ||
    /\b(?:service\s+non\s+compris|prix\s+nets?|tous\s+nos\s+prix|ttc)\b/i.test(cleaned) ||
    /\b(?:www\.|http|https|\.com|\.ma|\.fr)\b/i.test(cleaned)
  ) {
    return true;
  }

  // Téléphones isolés (ex: "+212 600000000" ou "0522123456")
  if (/^(?:\+?\d{1,4}[-.\s]?)?\(?\d{2,5}\)?[-.\s]?\d{2,4}[-.\s]?\d{2,4}$/.test(cleaned) && cleaned.length >= 8) {
    return true;
  }

  return false;
}

/**
 * Nettoie une chaîne de caractères en supprimant les scories et caractères parasites
 */
export function cleanText(str: string): string {
  if (!str) return '';
  let val = String(str).trim();

  val = val
    .replace(/^\d{1,3}\.\s*/, '') // Supprimer numéros d'articles "1. Salade"
    .replace(/\b(?:laf|ref|code)\b/gi, '')
    .replace(/^[\s\-–—_=*.#~:;,"']+|[\s\-–—_=*.#~:;,"']+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return val;
}

/**
 * Défusionne l'Arabe et le Français/Anglais si les langues sont mélangées dans un nom ou description.
 */
export function sanitizeLanguagePair(
  frInput: string,
  arInput: string,
  enInput?: string,
): { fr: string; ar: string; en: string } {
  let fr = cleanText(frInput);
  let ar = cleanText(arInput);
  let en = cleanText(enInput || '');

  // 1. Si 'fr' contient des caractères arabes (ex: "Salade Marocaine / سلطة مغربية")
  if (ARABIC_REGEX.test(fr)) {
    const arabicPart = fr.match(/[\u0600-\u06FF\s]+/g)?.join(' ').trim();
    const latinPart = fr.replace(/[\u0600-\u06FF]+/g, '').replace(/[\/()\-–—_]+/g, ' ').trim();

    fr = latinPart ? cleanText(latinPart) : '';
    if (arabicPart && (!ar || !ARABIC_REGEX.test(ar))) {
      ar = cleanText(arabicPart);
    }
  }

  // 2. Si 'ar' contient du texte latin (ex: "Tajine Poulet / طاجين دجاج")
  if (LATIN_REGEX.test(ar)) {
    const arabicPart = ar.match(/[\u0600-\u06FF\s]+/g)?.join(' ').trim();
    const latinPart = ar.replace(/[\u0600-\u06FF]+/g, '').replace(/[\/()\-–—_]+/g, ' ').trim();

    if (arabicPart) ar = cleanText(arabicPart);
    if (latinPart && (!fr || fr === 'Élément' || fr === 'Plat')) {
      fr = cleanText(latinPart);
    }
  }

  // 3. Si 'en' contient des caractères arabes
  if (ARABIC_REGEX.test(en)) {
    en = en.replace(/[\u0600-\u06FF]+/g, '').replace(/[\/()\-–—_]+/g, ' ').trim();
  }

  // Fallbacks réciproques
  if (!fr) fr = en || (ar ? 'Spécialité' : 'Plat');
  if (!en) en = fr;
  if (!ar) ar = fr;

  return { fr, ar, en };
}

/**
 * Extrait le prix si la chaîne de nom du plat contient un prix collé à la fin (ex: "Salade 45 DH")
 */
export function extractPriceFromDishName(nomStr: string): { cleanNom: string; extractedPrix: number | null } {
  if (!nomStr) return { cleanNom: '', extractedPrix: null };

  const regexPrice = /\s+(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:DH|DHS|MAD|€|EUR|\$|USD|AED|SAR|TND|DA)?\s*$/i;
  const match = nomStr.match(regexPrice);

  if (match) {
    const prixVal = parseFloat(match[1].replace(',', '.'));
    const cleanNom = nomStr.replace(match[0], '').trim();
    if (!isNaN(prixVal) && prixVal > 0 && cleanNom.length >= 2) {
      return { cleanNom, extractedPrix: prixVal };
    }
  }

  return { cleanNom: nomStr, extractedPrix: null };
}

/**
 * Nettoie et défusionne l'ensemble des catégories et plats d'un menu.
 */
export function sanitizeMenuCategories<T extends { nom: any; plats: any[]; nom_original?: string }>(
  categories: T[],
): T[] {
  if (!Array.isArray(categories)) return [];

  const sanitizedCategories: T[] = [];

  for (const cat of categories) {
    const rawCatNomFr = typeof cat.nom === 'string' ? cat.nom : cat.nom?.fr || cat.nom_original || 'Catégorie';
    const rawCatNomAr = typeof cat.nom === 'object' ? cat.nom?.ar || rawCatNomFr : rawCatNomFr;
    const rawCatNomEn = typeof cat.nom === 'object' ? cat.nom?.en || rawCatNomFr : rawCatNomFr;

    if (isGarbageText(rawCatNomFr) && isGarbageText(rawCatNomAr)) {
      logger.debug('Catégorie ignorée car identifiée comme bruit OCR/LLM', { rawCatNomFr });
      continue;
    }

    const catNamePair = sanitizeLanguagePair(rawCatNomFr, rawCatNomAr, rawCatNomEn);

    const sanitizedPlats: any[] = [];

    for (const plat of cat.plats || []) {
      const rawPlatNomFr = typeof plat.nom === 'string' ? plat.nom : plat.nom?.fr || plat.nom_original || 'Plat';
      const rawPlatNomAr = typeof plat.nom === 'object' ? plat.nom?.ar || rawPlatNomFr : rawPlatNomFr;
      const rawPlatNomEn = typeof plat.nom === 'object' ? plat.nom?.en || rawPlatNomFr : rawPlatNomFr;

      if (isGarbageText(rawPlatNomFr) && isGarbageText(rawPlatNomAr)) {
        logger.debug('Plat ignoré car identifié comme bruit OCR/LLM', { rawPlatNomFr });
        continue;
      }

      // Décoller les prix collés au nom du plat (ex: "Salade 45 DH")
      const { cleanNom: nomCleanFr, extractedPrix: prixCleanFr } = extractPriceFromDishName(rawPlatNomFr);
      const platNamePair = sanitizeLanguagePair(nomCleanFr, rawPlatNomAr, rawPlatNomEn);

      let finalPrix = typeof plat.prix === 'number' && plat.prix > 0 ? plat.prix : (prixCleanFr ?? null);

      // Descriptions
      let descFr = plat.description?.fr || '';
      let descAr = plat.description?.ar || '';
      let descEn = plat.description?.en || '';
      const descPair = sanitizeLanguagePair(descFr, descAr, descEn);

      sanitizedPlats.push({
        ...plat,
        nom: platNamePair,
        description: descPair,
        prix: finalPrix,
      });
    }

    if (sanitizedPlats.length > 0 || categories.length === 1) {
      sanitizedCategories.push({
        ...cat,
        nom: catNamePair,
        plats: sanitizedPlats,
      });
    }
  }

  return sanitizedCategories;
}
