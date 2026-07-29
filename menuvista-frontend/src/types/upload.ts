export type JobStatus = 'en_cours' | 'termine' | 'echec';

export interface ParsedPlat {
  nom: string;
  prix: number | null;
  incertitude?: 'prix_manquant' | 'ligne_bruitee';
}

export interface ParsedCategorie {
  nom: string;
  plats: ParsedPlat[];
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

export interface StructurationResult {
  categories: ParsedCategorie[];
  stats: StructurationStats;
}

export interface UploadResponse {
  jobId: string;
  status: JobStatus;
  statut?: JobStatus;
  message: string;
}

export interface JobStatusResponse {
  jobId: string;
  status: JobStatus;
  statut?: JobStatus;
  ocr_raw_text: string | null;
  structured_data?: StructurationResult | null;
  cout_ia_estime?: number | null;
  error_message?: string | null;
  created_at: string;
  updated_at: string;
}
