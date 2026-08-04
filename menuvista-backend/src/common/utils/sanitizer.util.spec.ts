import {
  isGarbageText,
  cleanText,
  sanitizeLanguagePair,
  extractPriceFromDishName,
  sanitizeMenuCategories,
} from './sanitizer.util';

describe('Sanitizer Utility', () => {
  describe('isGarbageText', () => {
    it('should detect garbage noise text, addresses, phone numbers, and barcodes', () => {
      expect(isGarbageText('ICE 00123456789')).toBe(true);
      expect(isGarbageText('Tél: 06 12 34 56 78')).toBe(true);
      expect(isGarbageText('Service non compris')).toBe(true);
      expect(isGarbageText('laf')).toBe(true);
      expect(isGarbageText('ref')).toBe(true);
      expect(isGarbageText('PAG 1')).toBe(true);
      expect(isGarbageText('12345')).toBe(true);
      expect(isGarbageText('...')).toBe(true);
    });

    it('should allow valid category and dish names', () => {
      expect(isGarbageText('ENTRÉES')).toBe(false);
      expect(isGarbageText('Salade César')).toBe(false);
      expect(isGarbageText('سلطة قيصر')).toBe(false);
      expect(isGarbageText('Tajine Poulet')).toBe(false);
    });
  });

  describe('sanitizeLanguagePair', () => {
    it('should de-fuse bilingual French/Arabic strings', () => {
      const result = sanitizeLanguagePair('Salade Marocaine / سلطة مغربية', 'Salade Marocaine / سلطة مغربية');
      expect(result.fr).toBe('Salade Marocaine');
      expect(result.ar).toBe('سلطة مغربية');
    });

    it('should extract Latin text for fr and Arabic text for ar when mixed in opposite inputs', () => {
      const result = sanitizeLanguagePair('طاجين دجاج', 'Tajine Poulet / طاجين دجاج');
      expect(result.fr).toBe('Tajine Poulet');
      expect(result.ar).toBe('طاجين دجاج');
    });
  });

  describe('extractPriceFromDishName', () => {
    it('should extract price attached to dish name string', () => {
      const { cleanNom, extractedPrix } = extractPriceFromDishName('Salade César 45.00 DH');
      expect(cleanNom).toBe('Salade César');
      expect(extractedPrix).toBe(45);
    });
  });

  describe('sanitizeMenuCategories', () => {
    it('should remove garbage items and sanitize categories and dishes', () => {
      const input = [
        {
          nom: 'ENTRÉES / المقبلات',
          plats: [
            {
              nom: 'Salade César / سلطة قيصر 45 DH',
              description: { fr: 'Délicieuse salade', ar: 'سلطة شهية' },
              prix: null,
            },
            {
              nom: 'Tél: 06 12 34 56 78',
              prix: 10,
            },
            {
              nom: 'ICE 0012345',
              prix: 0,
            },
          ],
        },
        {
          nom: 'PAG 1',
          plats: [
            { nom: 'laf', prix: 5 },
          ],
        },
      ];

      const sanitized = sanitizeMenuCategories(input);

      expect(sanitized.length).toBe(1);
      expect(sanitized[0].nom.fr).toBe('ENTRÉES');
      expect(sanitized[0].nom.ar).toBe('المقبلات');
      expect(sanitized[0].plats.length).toBe(1);
      expect(sanitized[0].plats[0].nom.fr).toBe('Salade César');
      expect(sanitized[0].plats[0].nom.ar).toBe('سلطة قيصر');
      expect(sanitized[0].plats[0].prix).toBe(45);
    });
  });
});
