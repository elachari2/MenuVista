/** Résultat d'un plat parsé depuis le texte OCR brut. */
export interface ParsedPlat {
  nom: string;
  nom_ar?: string | null;
  prix: number | null;
  devise?: string | null;
  /** Flag d'incertitude pour révision humaine. */
  incertitude?: 'prix_manquant' | 'ligne_bruitee';
}

/** Résultat d'une catégorie parsée avec ses plats. */
export interface ParsedCategorie {
  nom: string;
  plats: ParsedPlat[];
}

/** Résultat complet de la structuration d'un texte OCR. */
export interface StructurationResult {
  categories: ParsedCategorie[];
  /** Statistiques globales du parsing. */
  stats: StructurationStats;
}

export interface StructurationStats {
  totalLignes: number;
  totalCategories: number;
  totalPlats: number;
  platsAvecPrix: number;
  platsSansPrix: number;
  lignesIgnorees: number;
  lignesBruitees: number;
}
