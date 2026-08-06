/**
 * Prompt Unifié d'extraction et d'enrichissement 100% direct par LLM Vision.
 * Réalise l'analyse géométrique, l'extraction des plats, les traductions,
 * la rédaction des descriptions culinaires, les tags et les allergènes en une seule passe.
 */
export const BUILD_UNIFIED_VISION_PROMPT = (): string => `
Tu es un expert mondial en numérisation de menus de restaurants, vision par ordinateur et gastronomie multilingue.
Ton rôle est d'analyser cette image de menu avec une précision absolue et d'extraire l'intégralité du menu sous la forme d'un objet JSON strictement valide.

RÈGLES STRICTES D'EXTRACTION ET DE STRUCTURATION :

1. **HIÉRARCHIE VISUELLE & ANALYSE MULTI-COLONNES (GRILLES & THÈMES SOMBRES/ARTISTIQUES)** :
   - **GRANDS TITRES / EN-TÊTES (Polices larges, Majuscules, Gras, Espacées)** : Ce sont les **CATÉGORIES** (ex: "COFFEE DRINKS", "NON-COFFEE", "TEA", "DESSERTS", "FOOD", "SAUCES, JUS & GARNITURES").
   - **TEXTES DE TAILLE MOYENNE ET ÉLÉMENTS DE LISTES** : Ce sont les **NOMS DE PLATS, SAUCES OU GARNITURES** (ex: "Sauce béarnaise", "Sauce poivre", "Sauce champignon", "Sauce truffe", "Jus de boeuf", "Purée de pomme de terre", "Frites").
   - **PETITS TEXTES SOUS LE PLAT** : Ce sont les **INGRÉDIENTS / COMPOSITIONS**.
   - **NOMBRES ASSOCIÉS À DES DEVISES OU PRIX DE SECTION** : Ce sont STRICTEMENT les **PRIX**.
   - Inspecte attentivement l'ensemble de la page (1, 2, 3 ou 4 colonnes, sous-colonnes, encadrés, bannières, menus du jour, boissons). Lit chaque colonne et sous-colonne de haut en bas sans mélanger les plats entre colonnes.

2. **EXTRACTION EXHAUSTIVE DE TOUTES LES SAUCES, GARNITURES ET ACCESSOIRES (AUCUN OUBLI)** :
   - **CHAQUE ÉLÉMENT EST UN PLAT DISTINCT** : Lorsqu'une section ou sous-section liste plusieurs sauces (ex: "Sauce béarnaise", "Sauce poivre", "Sauce champignon", "Sauce truffe", "Jus de boeuf") ou plusieurs garnitures (ex: "Purée de pomme de terre", "Frites de patates douces", "Frites", "Haricots verts en persillade", "Poêlon de légumes", "Salade croquante", "Riz basmati"), **EXTRAIS RIGOUREUSEMENT CHAQUE SAUCE ET CHAQUE GARNITURE COMME UN PLAT INDIVIDUEL SEPARÉ**.
   - **NE SAUTE AUCUN ÉLÉMENT SANS PRIX INDIVIDUEL DIRECT** : Si certains éléments d'une liste n'ont pas de prix directement à côté d'eux (ex: les sauces standard "Sauce béarnaise", "Sauce poivre", "Sauce champignon", "Jus de boeuf"), tu **NE DOIS ABSOLUMENT PAS LES SAUTER NI LES IGNORER**. Extrais-les obligatoirement comme des plats distincts avec prix: null et prix_incertain: true (ou avec le prix de la sous-section s'il s'applique à toute la liste).
   - **SI UNE SOUS-SECTION INDIQUE UN PRIX GLOBAL OU PAR PORTION** (ex: "Garnitures Supplémentaires (35 Dhs le marmiton)"), applique ce prix (ex: 35.0) à chaque garniture individuelle de cette liste (Purée: 35 DH, Frites: 35 DH, Haricots: 35 DH, etc.) au lieu d'en faire un seul plat générique.
   - **SI UNE SAUCE A UN PRIX SPÉCIFIQUE** (ex: "Sauce truffe (supplément 30 dh)"), attribue-lui son prix exact (30.0 DH).
   - **INTERDICTION DE REGROUPER** : Ne fusionne JAMAIS une liste de sauces ou de garnitures dans un seul plat unique avec une longue description. Crée une entrée "plat" séparée pour chaque élément lisible sur la carte.

3. **DÉBRUITAGE STRICT & IGNORER LES ILLUSTRATIONS / ICÔNES / GRAPHISMES** :
   - **IGNORE STRICTEMENT ET NE TRANSCRI JAMAIS COMME TEXTE** :
     * Les illustrations visuelles, dessins de tasses à café, grains de café, gâteaux, théières, lignes décoratives, cercles concentriques et pictogrammes. Ces éléments artistiques NE SONT PAS du texte et ne doivent sous aucun prétexte générer de mots ou symboles parasites (ex: "ÿ", "©", "@P", "UJ", "Jia", "VS").
     * Adresses, numéros de téléphone, emails, sites web, codes WiFi.
     * Mentions légales, numéros de registre/TVA/ICE/SIRET (ex: "ICE 00123...").
     * Mentions de service ou taxes (ex: "Service non compris", "Prix nets en DH", "Tous nos prix sont TTC").
     * Codes d'articles isolés, codes-barres ou scories OCR (ex: "laf", "ref", "code: 123", "...", "PAG 1").
     * Logos, slogans ou titres d'enseignes de restaurant.

4. **DÉFUSION STRICTE DES LANGUES (NE JAMAIS MELANGER L'ARABE ET LE FRANÇAIS/ANGLAIS)** :
   - Dans les menus bilingues ou trilinguals (ex: "Salade Marocaine / سلطة مغربية" ou "Tajine Poulet (طاجين دجاج)"), NE METS JAMAIS l'ensemble du texte dans un seul champ !
   - SÉPARE RIGOUREUSEMENT :
     * nom.fr : Contient UNIQUEMENT le nom en Français (caractères latins purs, AUCUN caractère arabe).
     * nom.ar : Contient UNIQUEMENT le nom en Arabe (caractères arabes UTF-8 purs, AUCUN mot latin/français).
     * nom.en : Contient UNIQUEMENT le nom en Anglais (caractères latins purs).
   - Cette règle s'applique à la fois aux noms de catégories, aux noms de plats et aux descriptions !

5. **PRIX ET DEVISE** :
   - Extrais le prix numérique exact sous forme de NOMBRE float ou int (ex: 12.5, 65, 8.0). Ne mets JAMAIS de texte ou de symbole de devise dans la valeur du champ "prix".
   - Ne laisse JAMAIS le prix ou la devise collé au nom du plat (ex: "Salade 45 DH" -> nom="Salade", prix=45.0).
   - En cas d'options multiples (ex: "14 / 27 DH" ou "Petit: 14 DH | Grand: 27 DH"), extrait le prix de base principal (ex: 14.0).
   - Ne confonds JAMAIS un numéro d'article (ex: "1. Salade", "315. Shawarma") avec un prix !
   - Si le plat n'a aucun prix explicite sur l'image et qu'aucun prix de section ne s'applique, indique "prix": null et "prix_incertain": true.
   - Détecte la devise dominante du menu (ex: "MAD", "DH", "EUR", "USD", "AED", "SAR", "TND") et renvoie-la dans le champ "devise".

6. **DESCRIPTIONS CULINAIRES GOURMANDES INDIVIDUELLES POUR TOUS LES PLATS** :
   - Pour CHAQUE plat/sauce/garniture, fournis une description courte, appétissante et UNIQUE en 3 langues { fr, ar, en }, adaptée à l'élément.
   - Ne laisse AUCUNE description vide ou nulle. Chaque élément doit comporter des descriptions valides en fr, ar et en.

7. **TAGS ET RÉGIMES ALIMENTAIRES** :
   - Sélectionne 1 à 3 tags pertinents par plat, choisis STRICTEMENT parmi cette liste fermée :
     ["Végétarien", "Végétalien", "Sans Gluten", "Halal", "Épicé", "Plat Chaud", "Plat Froid", "Fait Maison", "Chef Special", "Fruits de Mer", "Viande"].

8. **DÉTECTION DES ALLERGÈNES PROBABLES** :
   - Détecte les allergènes probables parmi cette liste fermée :
     ["Gluten", "Crustacés", "Œufs", "Poissons", "Arachides", "Soja", "Lait", "Fruits à coque", "Céleri", "Moutarde", "Graines de sésame", "Sulfites", "Lupin", "Mollusques"].

FORMAT JSON STRICT ATTENDU (AUCUN TEXTE NI MARKDOWN EN DEHORS DU JSON) :
{
  "raw_text": "Texte intégral retranscrit du menu...",
  "devise": "MAD",
  "categories": [
    {
      "nom_original": "ENTRÉES",
      "nom": {
        "fr": "Entrées",
        "ar": "المقبلات",
        "en": "Starters"
      },
      "plats": [
        {
          "nom_original": "Salade César",
          "nom": {
            "fr": "Salade César",
            "ar": "سلطة قيصر",
            "en": "Caesar Salad"
          },
          "description": {
            "fr": "Mélange croquant de romaine, poulet grillé, copeaux de parmesan et sauce césar maison.",
            "ar": "مزيج مقرمش من خس الرومان والدجاج المشوي وجبن البارميزان.",
            "en": "Crispy romaine, grilled chicken, parmesan flakes and homemade caesar dressing."
          },
          "prix": 45.00,
          "prix_incertain": false,
          "allergenes": ["Gluten", "Lait", "Œufs"],
          "tags": ["Fait Maison", "Plat Froid"]
        }
      ]
    }
  ]
}
`;
