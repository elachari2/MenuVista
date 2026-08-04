import { OcrPreprocessorService } from './ocr-preprocessor.service';

describe('OcrPreprocessorService', () => {
  let service: OcrPreprocessorService;

  beforeEach(() => {
    service = new OcrPreprocessorService();
  });

  it('devrait nettoyer les caractères spéciaux et répétitions de points', () => {
    const raw = `ENTRÉES......\nFish and chips. Tee ET NASA vd...... 159 Dhs\nTest 45 MAD`;
    const res = service.cleanText(raw);

    expect(res.cleaned).toContain('ENTRÉES');
    expect(res.cleaned).toContain('Fish and chips');
    expect(res.cleaned).toContain('Test 45 MAD');
    expect(res.stats.lignes).toBeGreaterThan(0);
    expect(res.stats.mots).toBeGreaterThan(0);
  });

  it('devrait extraire les prix avec la méthode detectPrix', () => {
    const text = 'Tajine poulet 65 Dhs\nCouscous Royal 120.50 MAD\nEau minérale 15 EUR';
    const detected = service.detectPrix(text);

    expect(detected.length).toBe(3);
    expect(detected[0].prix).toBe(65);
    expect(detected[1].prix).toBe(120.5);
    expect(detected[2].prix).toBe(15);
  });
});
