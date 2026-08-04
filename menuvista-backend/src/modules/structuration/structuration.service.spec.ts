import { StructurationService } from './structuration.service';

describe('StructurationService', () => {
  let service: StructurationService;

  beforeEach(() => {
    service = new StructurationService();
  });

  // ─── Cas basique : menu standard avec catégories et plats ──────────────

  it('devrait parser un menu standard avec catégories en MAJUSCULES', () => {
    const ocrText = `
ENTRÉES
Salade César 45 DH
Soupe du jour 30 DH

PLATS PRINCIPAUX
Couscous Royal 85 DH
Tajine poulet 65 DH
Grillades mixtes 95 DH

DESSERTS
Crème brûlée 35 DH
Tarte tatin 40 DH
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories).toHaveLength(3);

    expect(result.categories[0].nom).toBe('ENTRÉES');
    expect(result.categories[0].plats).toHaveLength(2);
    expect(result.categories[0].plats[0]).toEqual({ nom: 'Salade César', prix: 45 });
    expect(result.categories[0].plats[1]).toEqual({ nom: 'Soupe du jour', prix: 30 });

    expect(result.categories[1].nom).toBe('PLATS PRINCIPAUX');
    expect(result.categories[1].plats).toHaveLength(3);
    expect(result.categories[1].plats[0]).toEqual({ nom: 'Couscous Royal', prix: 85 });

    expect(result.categories[2].nom).toBe('DESSERTS');
    expect(result.categories[2].plats).toHaveLength(2);

    // Stats
    expect(result.stats.totalCategories).toBe(3);
    expect(result.stats.totalPlats).toBe(7);
    expect(result.stats.platsAvecPrix).toBe(7);
    expect(result.stats.platsSansPrix).toBe(0);
  });

  // ─── Prix avec décimales et devises variées ────────────────────────────

  it('devrait gérer les prix décimaux et différentes devises', () => {
    const ocrText = `
MENU
Burger classique 12,50€
Salade niçoise 8.90 EUR
Thé à la menthe 15 MAD
Pizza margherita 55.00 DA
    `.trim();

    const result = service.parse(ocrText);
    const plats = result.categories[0].plats;

    expect(plats[0]).toEqual({ nom: 'Burger classique', prix: 12.5 });
    expect(plats[1]).toEqual({ nom: 'Salade niçoise', prix: 8.9 });
    expect(plats[2]).toEqual({ nom: 'Thé à la menthe', prix: 15 });
    expect(plats[3]).toEqual({ nom: 'Pizza margherita', prix: 55 });
  });

  // ─── Séparateurs visuels avec points/tirets ────────────────────────────

  it('devrait parser les plats avec séparateurs visuels (points, tirets)', () => {
    const ocrText = `
ENTRÉES
Salade César ........ 45 DH
Soupe du jour ------ 30 DH
Bruschetta _________ 35 DH
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories[0].plats).toHaveLength(3);
    expect(result.categories[0].plats[0]).toEqual({ nom: 'Salade César', prix: 45 });
    expect(result.categories[0].plats[1]).toEqual({ nom: 'Soupe du jour', prix: 30 });
    // Les underscores massifs déclenchent le flag ligne_bruitee, mais le plat est extrait
    expect(result.categories[0].plats[2]).toEqual({ nom: 'Bruschetta', prix: 35, incertitude: 'ligne_bruitee' });
  });

  // ─── Catégories détectées par séparateurs ──────────────────────────────

  it('devrait détecter les catégories suivies de séparateurs (------)', () => {
    const ocrText = `
Entrées
------
Salade mixte 25 DH
Soupe harira 20 DH

Plats
------
Couscous 65 DH
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories).toHaveLength(2);
    expect(result.categories[0].nom).toBe('Entrées');
    expect(result.categories[0].plats).toHaveLength(2);
    expect(result.categories[1].nom).toBe('Plats');
    expect(result.categories[1].plats).toHaveLength(1);
  });

  // ─── Plats sans prix → flag prix_manquant ──────────────────────────────

  it('devrait marquer les plats sans prix avec incertitude prix_manquant', () => {
    const ocrText = `
BOISSONS
Eau minérale
Coca-Cola 15 DH
Jus d'orange frais
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories[0].plats).toHaveLength(3);
    expect(result.categories[0].plats[0]).toEqual({
      nom: 'Eau minérale',
      prix: null,
      incertitude: 'prix_manquant',
    });
    expect(result.categories[0].plats[1]).toEqual({ nom: 'Coca-Cola', prix: 15 });
    expect(result.categories[0].plats[2]).toEqual({
      nom: "Jus d'orange frais",
      prix: null,
      incertitude: 'prix_manquant',
    });

    expect(result.stats.platsSansPrix).toBe(2);
    expect(result.stats.platsAvecPrix).toBe(1);
  });

  // ─── Plats avant toute catégorie → "Sans catégorie" ────────────────────

  it('devrait créer une catégorie "Sans catégorie" pour les plats orphelins', () => {
    const ocrText = `
Tajine agneau 75 DH
Couscous 60 DH
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories).toHaveLength(1);
    expect(result.categories[0].nom).toBe('Sans catégorie');
    expect(result.categories[0].plats).toHaveLength(2);
  });

  // ─── Texte OCR vide ───────────────────────────────────────────────────

  it('devrait retourner un résultat vide pour un texte vide', () => {
    const result = service.parse('');

    expect(result.categories).toHaveLength(0);
    expect(result.stats.totalPlats).toBe(0);
    expect(result.stats.totalCategories).toBe(0);
  });

  it('devrait retourner un résultat vide pour un texte avec seulement des espaces', () => {
    const result = service.parse('   \n\n   \n   ');

    expect(result.categories).toHaveLength(0);
  });

  // ─── Catégories vides filtrées ─────────────────────────────────────────

  it('devrait supprimer les catégories sans plats', () => {
    const ocrText = `
ENTRÉES

PLATS
Couscous Royal 85 DH

DESSERTS
    `.trim();

    const result = service.parse(ocrText);

    // Seule la catégorie PLATS a des plats
    const nomsCategories = result.categories.map((c) => c.nom);
    expect(nomsCategories).toContain('PLATS');
    // Les catégories vides sont filtrées
    for (const cat of result.categories) {
      expect(cat.plats.length).toBeGreaterThan(0);
    }
  });

  // ─── Séparateurs visuels ignorés ───────────────────────────────────────

  it('devrait ignorer les lignes de séparateurs', () => {
    const ocrText = `
ENTRÉES
----------
Salade 25 DH
==========
PLATS
**********
Tajine 65 DH
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories).toHaveLength(2);
    expect(result.stats.lignesIgnorees).toBeGreaterThanOrEqual(2);
  });

  // ─── Menu réaliste avec bruit OCR ──────────────────────────────────────

  it('devrait gérer un menu réaliste avec du bruit OCR', () => {
    const ocrText = `
RESTAURANT LE BOSPHORE

ENTRÉES
Salade marocaine 25 DH
Briouates fromage 30 DH
Zaalouk 20 DH

PLATS PRINCIPAUX
Tajine poulet citron confit 65 DH
Couscous Royal 7 légumes 85 DH
Grillades mixtes 95 DH
Pastilla au poulet 70 DH

DESSERTS
Corne de gazelle 25 DH
Baklava 30 DH
Thé à la menthe 15 DH
    `.trim();

    const result = service.parse(ocrText);

    expect(result.stats.totalPlats).toBeGreaterThanOrEqual(10);
    expect(result.stats.platsAvecPrix).toBeGreaterThanOrEqual(10);
    expect(result.categories.length).toBeGreaterThanOrEqual(3);
  });

  // ─── Prix sans devise ─────────────────────────────────────────────────

  it('devrait accepter les prix sans devise explicite', () => {
    const ocrText = `
MENU
Salade 25
Soupe 30
Tajine 65
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories[0].plats).toHaveLength(3);
    expect(result.categories[0].plats[0].prix).toBe(25);
    expect(result.categories[0].plats[2].prix).toBe(65);
  });

  it('devrait parser les prix en début de ligne avec devise', () => {
    const ocrText = `
PLATS
85 DH Couscous Royal
12.50 EUR Salade niçoise
    `.trim();

    const result = service.parse(ocrText);
    const plats = result.categories[0].plats;

    expect(plats[0]).toEqual({ nom: 'Couscous Royal', prix: 85 });
    expect(plats[1]).toEqual({ nom: 'Salade niçoise', prix: 12.5 });
  });

  it('devrait parser les prix avec devise en préfixe (AED)', () => {
    const ocrText = `
SHAWARMA
AED. 14/27 SHAWARMA PLATE
AED 7.00 SHAWARMA SANDWICH
    `.trim();

    const result = service.parse(ocrText);
    const plats = result.categories[0].plats;

    expect(plats[0]).toEqual({ nom: 'SHAWARMA PLATE', prix: 14 });
    expect(plats[1]).toEqual({ nom: 'SHAWARMA SANDWICH', prix: 7 });
  });

  it('devrait parser les lignes avec code article', () => {
    const ocrText = `
MENU
315. SHAWARMA 7.00
316. TURKEY SHAWARMA 12.00 AED
    `.trim();

    const result = service.parse(ocrText);
    const plats = result.categories[0].plats;

    expect(plats[0]).toEqual({ nom: 'SHAWARMA', prix: 7 });
    expect(plats[1]).toEqual({ nom: 'TURKEY SHAWARMA', prix: 12 });
  });

  it('devrait détecter la devise dominante dans le texte OCR', () => {
    const ocrText = `
SHAWARMA
AED 7.00 Sandwich
AED 12.00 Plate
AED 15.00 Special
    `.trim();

    expect(service.detectDevise(ocrText)).toBe('AED');
  });

  it('devrait parser les catégories en arabe et les prix avec espaces OCR', () => {
    const ocrText = `
المقبلات
سلطة قيصر 45 . 50 DH
حساء اليوم 30 , 00 DH

الأطباق الرئيسية
طاجين دجاج 65 DH
    `.trim();

    const result = service.parse(ocrText);

    expect(result.categories).toHaveLength(2);
    expect(result.categories[0].nom).toBe('المقبلات');
    expect(result.categories[0].plats[0].prix).toBe(45.5);
    expect(result.categories[0].plats[1].prix).toBe(30);
    expect(result.categories[1].nom).toBe('الأطباق الرئيسية');
    expect(result.categories[1].plats[0].prix).toBe(65);
  });
});
