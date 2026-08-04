import { z } from 'zod';

const ARABIC_REGEX = /[\u0600-\u06FF]/;
const LATIN_REGEX = /[a-zA-ZÀ-ÿ]/;

/**
 * Nettoie une chaîne de caractères pour éliminer le bruit OCR/LLM
 */
export function cleanStringNoise(str: string): string {
  if (!str) return '';
  let cleaned = String(str).trim();

  cleaned = cleaned
    .replace(/\b(?:laf|ref|code|pag\s*\d+|tél|tel|wifi|ice|siret|vat)\b/gi, '')
    .replace(/^[\s\-–—_=*.#~:;,"']+|[\s\-–—_=*.#~:;,"']+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return cleaned;
}

/**
 * Défusionne l'Arabe et le Français/Anglais si les langues sont mélangées dans une chaîne
 */
export function sanitizeLanguageString(input: any, targetLang: 'fr' | 'ar' | 'en'): string {
  if (input === null || input === undefined) return '';
  let val = cleanStringNoise(String(input));
  if (!val) return '';

  if (targetLang === 'fr' || targetLang === 'en') {
    if (ARABIC_REGEX.test(val)) {
      // Ex: "Salade Marocaine / سلطة مغربية" -> ne garder que la partie latine
      const latinParts = val.replace(/[\u0600-\u06FF]+/g, '').replace(/[\/()\-–—_]+/g, ' ');
      val = cleanStringNoise(latinParts);
    }
  } else if (targetLang === 'ar') {
    if (ARABIC_REGEX.test(val)) {
      // Ex: "Tajine Poulet / طاجين دجاج" -> conserver uniquement la séquence arabe
      const matchAr = val.match(/[\u0600-\u06FF\s]+/g);
      if (matchAr) {
        val = cleanStringNoise(matchAr.join(' '));
      }
    } else {
      // Pas de caractères arabes, on réinitialise pour laisser le fallback traduire
      val = '';
    }
  }

  return val;
}

/**
 * Schéma tolérant pour les objets multilingues { fr, ar, en }, acceptant également des chaînes simples ou valeurs nulles.
 */
export const TraductionMultilingueSchema = z.union([
  z.string().transform((val) => {
    const cleaned = cleanStringNoise(val);
    const hasAr = ARABIC_REGEX.test(cleaned);

    let fr = sanitizeLanguageString(cleaned, 'fr');
    let ar = sanitizeLanguageString(cleaned, 'ar');

    if (!fr) fr = cleaned || 'Élément';
    if (!ar) ar = hasAr ? cleaned : fr;
    const en = fr;

    return { fr, ar, en };
  }),
  z
    .object({
      fr: z.any().optional().nullable(),
      ar: z.any().optional().nullable(),
      en: z.any().optional().nullable(),
    })
    .transform((obj) => {
      let fr = sanitizeLanguageString(obj.fr, 'fr');
      let ar = sanitizeLanguageString(obj.ar, 'ar');
      let en = sanitizeLanguageString(obj.en, 'en');

      const primary = fr || en || (obj.fr ? String(obj.fr) : '') || 'Élément';
      if (!fr) fr = primary;
      if (!en) en = fr;
      if (!ar) ar = primary;

      return { fr, ar, en };
    }),
]);

export type TraductionMultilingueDto = z.infer<typeof TraductionMultilingueSchema>;

export const TAGS_AUTORISES = [
  'Végétarien',
  'Végétalien',
  'Sans Gluten',
  'Halal',
  'Épicé',
  'Plat Chaud',
  'Plat Froid',
  'Fait Maison',
  'Chef Special',
  'Fruits de Mer',
  'Viande',
] as const;

export const ALLERGENES_AUTORISES = [
  'Gluten',
  'Crustacés',
  'Œufs',
  'Poissons',
  'Arachides',
  'Soja',
  'Lait',
  'Fruits à coque',
  'Céleri',
  'Moutarde',
  'Graines de sésame',
  'Sulfites',
  'Lupin',
  'Mollusques',
] as const;

export const PlatEnrichmentSchema = z.object({
  id_plat_original: z.string().optional(),
  nom_original: z.string().optional(),
  nom: TraductionMultilingueSchema,
  description: TraductionMultilingueSchema.optional().default({
    fr: 'Délicieuse spécialité préparée sur place.',
    ar: 'وجبة شهية محضرة بعناية.',
    en: 'Delicious specialty prepared fresh on site.',
  }),
  prix: z
    .any()
    .optional()
    .nullable()
    .transform((v) => {
      if (v === null || v === undefined) return null;
      if (typeof v === 'number') {
        return isNaN(v) || v <= 0 || v > 100000 ? null : v;
      }
      const str = String(v).trim();
      if (!str) return null;

      // Si format d'option multiple ("14/27 DH" ou "14 - 27"), prendre la 1ere valeur
      const firstPart = str.split(/[\/|\-]/)[0].trim();
      // Remplace virgule par point "14,50" -> "14.50"
      const normalized = firstPart.replace(/\s*([.,])\s*/g, '.');
      const match = normalized.match(/(\d+(?:\.\d+)?)/);
      if (match) {
        const parsed = parseFloat(match[1]);
        return isNaN(parsed) || parsed <= 0 || parsed > 100000 ? null : parsed;
      }
      return null;
    }),
  prix_incertain: z.boolean().optional().default(false),
  allergenes: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([]),
});

export type PlatEnrichmentDto = z.infer<typeof PlatEnrichmentSchema>;

export const CategorieEnrichmentSchema = z.object({
  nom_original: z.string().optional(),
  nom: TraductionMultilingueSchema,
  plats: z.array(PlatEnrichmentSchema).optional().default([]),
});

export type CategorieEnrichmentDto = z.infer<typeof CategorieEnrichmentSchema>;

export const MenuEnrichmentSchema = z.object({
  categories: z.array(CategorieEnrichmentSchema).optional().default([]),
});

export type MenuEnrichmentDto = z.infer<typeof MenuEnrichmentSchema>;

export const UnifiedMenuExtractionSchema = z.object({
  raw_text: z.string().optional().default(''),
  devise: z.string().optional().default('MAD'),
  categories: z.array(CategorieEnrichmentSchema).optional().default([]),
});

export type UnifiedMenuExtractionDto = z.infer<typeof UnifiedMenuExtractionSchema>;

export interface EnrichmentResultWithCost {
  data: MenuEnrichmentDto;
  cout_ia_estime: number; // en USD
  tokens_input: number;
  tokens_output: number;
  retryCount: number;
}
