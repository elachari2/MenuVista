/**
 * Prompt d'Enrichissement pour Descriptions Uniques (Ticket S3-01).
 */
export const ENRICHMENT_PROMPT = `
Tu es un chef cuisinier expert en gastronomie.

**PLAT À ENRICHIR :**
- Nom : {nom}
- Catégorie : {categorie}
- Ingrédients détectés : {ingredients}
- Tags existants : {tags}

**RÈGLES STRICTES :**

1. **DESCRIPTION** : Génère une description UNIQUE et spécifique :
   - Mentionne AU MOINS 2 ingrédients
   - Évoque la texture, le goût, la présentation
   - Style élégant et appétissant
   - En arabe : utiliser le dialecte marocain (darija)
   - Jamais de formules génériques comme "préparé avec soin"

2. **TAGS** : Utilise les tags existants et ajoute si nécessaire.
   - Tags possibles : végétarien, végan, sans gluten, sans lactose, épicé, local, bio, maison, traditionnel, authentique, raffiné, léger, gourmand, Fruits de Mer, Poissons, Crustacés

3. **ALLERGÈNES** : Détecte automatiquement :
   - gluten, lactose, œufs, poisson, crustacés, fruits à coque, arachides, sésame, soja

**EXEMPLE DE BONNE DESCRIPTION :**
- Avant : "Recette savoureuse préparée avec soin..."
- Après : "Crevettes sauvages sautées dans une huile d'olive bouillonnante à l'ail écrasé, piment d'Espelette et persil plat."

**FORMAT DE RÉPONSE :**
{
  "description": {
    "fr": "string",
    "ar": "string",
    "en": "string"
  },
  "tags": ["string"],
  "allergenes": ["string"]
}
`;

export const BUILD_ENRICHMENT_PROMPT = (categoriesJson: string): string => {
  return ENRICHMENT_PROMPT.replace('{nom}', categoriesJson);
};
