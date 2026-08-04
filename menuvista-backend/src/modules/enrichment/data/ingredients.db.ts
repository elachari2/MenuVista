/**
 * Dataset d'Ingrédients pour Détection (Ticket S3-02).
 */
export interface IngredientMeta {
  category: string;
  allergens: string[];
  tags: string[];
}

export const ingredientsDB: Record<string, IngredientMeta> = {
  // Légumes
  "ail": { category: "legume", allergens: [], tags: ["aromatique"] },
  "oignon": { category: "legume", allergens: [], tags: ["fondant"] },
  "piment": { category: "legume", allergens: [], tags: ["épicé"] },
  "tomate": { category: "legume", allergens: [], tags: ["frais"] },
  "avocat": { category: "legume", allergens: [], tags: ["crémeux"] },
  "citron": { category: "agrume", allergens: [], tags: ["acide"] },

  // Fruits de mer
  "crevettes": { category: "crustace", allergens: ["crustacés"], tags: ["Fruits de Mer", "Crustacés"] },
  "poisson": { category: "poisson", allergens: ["poisson"], tags: ["Poissons"] },
  "saumon": { category: "poisson", allergens: ["poisson"], tags: ["Poissons", "riche"] },
  "thon": { category: "poisson", allergens: ["poisson"], tags: ["Poissons"] },

  // Viandes
  "poulet": { category: "viande", allergens: [], tags: ["léger", "halal"] },
  "agneau": { category: "viande", allergens: [], tags: ["fondant", "marocain"] },
  "boeuf": { category: "viande", allergens: [], tags: ["savoureux"] },

  // Fromages
  "mozzarella": { category: "fromage", allergens: ["lactose"], tags: ["crémeux"] },
  "parmesan": { category: "fromage", allergens: ["lactose"], tags: ["affiné"] },
  "cheddar": { category: "fromage", allergens: ["lactose"], tags: ["fondant"] },

  // Pâtes
  "spaghetti": { category: "pâtes", allergens: ["gluten"], tags: ["italien"] },
  "gnocchis": { category: "pâtes", allergens: ["gluten"], tags: ["italien"] },

  // Autres
  "huile d'olive": { category: "huile", allergens: [], tags: ["sain", "méditerranéen"] },
  "basilic": { category: "herbe", allergens: [], tags: ["aromatique"] },
  "persil": { category: "herbe", allergens: [], tags: ["aromatique"] },
  "coriandre": { category: "herbe", allergens: [], tags: ["aromatique"] },
  "zaatar": { category: "épice", allergens: [], tags: ["marocain", "traditionnel"] },
};

export interface CulinaryDishEntry {
  nomKeywords: string[];
  nom: { fr: string; ar: string; en: string };
  description: { fr: string; ar: string; en: string };
  allergenes: string[];
  tags: string[];
}

export const CULINARY_DATASET: CulinaryDishEntry[] = [
  {
    nomKeywords: ['shawarma', 'شاورما'],
    nom: { fr: 'Shawarma Traditionnel', ar: 'شاورما دجاج أصيلة', en: 'Traditional Shawarma' },
    description: {
      fr: 'Émincé de viande mariné aux épices orientales, grillé à la broche et servi avec crème d’ail.',
      ar: 'شرائح دجاج متبلة بالطريقة الشرقية محمرة مع صلصة الثوم.',
      en: 'Thinly sliced marinated meat roasted on a vertical spit with garlic sauce.',
    },
    allergenes: ['Gluten', 'Graines de sésame'],
    tags: ['Plat Chaud', 'Halal', 'Fait Maison'],
  },
  {
    nomKeywords: ['crevettes pil pil', 'pil pil'],
    nom: { fr: 'Crevettes Pil Pil à l’Ail & Piment', ar: 'روبيان بيل بيل بالثوم والفلفل', en: 'Garlic & Chili Pil Pil Prawns' },
    description: {
      fr: 'Crevettes sauvages sautées dans une huile d’olive bouillonnante à l’ail écrasé, piment d’Espelette et persil plat.',
      ar: 'روبيان طازج مطهو في زيت الزيتون الحار مع الثوم المهروس والفلفل الحار.',
      en: 'Sizzling wild prawns cooked in bubbling olive oil with crushed garlic, chili pepper, and parsley.',
    },
    allergenes: ['Crustacés'],
    tags: ['Fruits de Mer', 'Plat Chaud', 'Chef Special'],
  },
  {
    nomKeywords: ['salade cesar', 'salade césar', 'caesar salad'],
    nom: { fr: 'Salade César', ar: 'سلطة قيصر', en: 'Caesar Salad' },
    description: {
      fr: 'Mélange croquant de romaine, filets de poulet grillé, copeaux de parmesan, croutons dorés et sa célèbre sauce césar crémeuse.',
      ar: 'مزيج مقرمش من خس الرومان، شرائح الدجاج المشوي، جبن البارميزان، قطع الخبز المحمص مع صلصة قيصر الكلاسيكية.',
      en: 'Crispy romaine lettuce, grilled chicken strips, shaved parmesan, golden croutons, and rich creamy caesar dressing.',
    },
    allergenes: ['Gluten', 'Lait', 'Œufs'],
    tags: ['Fait Maison', 'Plat Froid'],
  },
];

export function findCulinaryMatch(platNom: string): CulinaryDishEntry | null {
  const lower = platNom.toLowerCase().trim();
  for (const entry of CULINARY_DATASET) {
    if (entry.nomKeywords.some((kw) => lower.includes(kw))) {
      return entry;
    }
  }
  return null;
}

export function generateSpecificDescription(platNom: string, catNom?: string): { fr: string; ar: string; en: string } {
  const cleanNom = platNom.trim();
  const lowerNom = cleanNom.toLowerCase();

  for (const [key, value] of Object.entries(ingredientsDB)) {
    if (lowerNom.includes(key)) {
      return {
        fr: `${cleanNom} préparé avec ${key} (${value.category}), aux arômes ${value.tags.join(', ')}.`,
        ar: `${cleanNom} محضر مع ${key}.`,
        en: `${cleanNom} prepared with ${key}, featuring ${value.tags.join(', ')} flavors.`,
      };
    }
  }

  return {
    fr: `Recette savoureuse de ${cleanNom} préparée avec des ingrédients frais.`,
    ar: `وصفة شهية من ${cleanNom} محضرة بمكونات طازجة.`,
    en: `Savory recipe of ${cleanNom} prepared with fresh ingredients.`,
  };
}

export function detectProbableAllergens(platNom: string, catNom?: string): string[] {
  const allergens: string[] = [];
  const lower = platNom.toLowerCase();

  for (const [key, value] of Object.entries(ingredientsDB)) {
    if (lower.includes(key)) {
      for (const a of value.allergens) {
        if (!allergens.includes(a)) allergens.push(a);
      }
    }
  }

  if (allergens.length === 0) {
    const match = findCulinaryMatch(platNom);
    if (match) return match.allergenes;
  }

  return allergens;
}
