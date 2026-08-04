/**
 * Prompt de structuration et correction d'erreurs OCR pour MenuVista (Ticket S2-03).
 */
export const STRUCTURATION_PROMPT = `
Tu es un expert en structuration de menus restaurants.

**TEXTE OCR BRUT :**
{extractedText}

**RÈGLES STRICTES :**

1. **NOMS DE PLATS** : Le nom du plat est le premier mot/phrase de la ligne.
   - Exemple: "Crevettes Pil Pil à l'Ail & Piment" est le nom
   - Ce qui suit sur la même ligne ou la ligne suivante est la description
   - Si le nom contient des caractères bruités (ex: "Fish and chips. Tee ET NASA vd"), ne garde que la première partie

2. **DESCRIPTION** : La description contient les ingrédients.
   - Exemple: "Crevettes sauvages sautées dans une huile d'olive..."
   - Si le nom est bruité, utilise la partie la plus lisible

3. **CATÉGORIES** : Les catégories sont en MAJUSCULES.
   - Exemple: "TAPAS", "ENTRÉES", "VIANDES", "POISSONS"
   - Regroupe les plats sous la bonne catégorie
   - Si un plat est mal classifié, replace-le dans la bonne catégorie

4. **PRIX** : Extrais tous les prix.
   - Exemple: "99 Dhs", "99 DH", "185 Dhs"
   - Si pas de prix → prix = null

5. **TAGS** : Détecte automatiquement les tags possibles.
   - "Fait Maison", "Poissons", "Fruits de Mer", "Crustacés", "Plat Chaud", "Chef Special"

**FORMAT DE RÉPONSE :**
{
  "categories": [
    {
      "nom": "string",
      "plats": [
        {
          "nom": "string",
          "description": "string",
          "prix": number | null,
          "tags": ["string"]
        }
      ]
    }
  ],
  "statistiques": {
    "total_categories": 0,
    "total_plats": 0,
    "plats_sans_prix": 0
  }
}
`;

export const BUILD_STRUCTURATION_PROMPT = (extractedText: string): string => {
  return STRUCTURATION_PROMPT.replace('{extractedText}', extractedText);
};
