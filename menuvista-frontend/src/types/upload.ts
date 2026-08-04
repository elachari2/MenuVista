export type JobStatus = 'en_cours' | 'termine' | 'echec';

export interface TraductionMultilingue {
  fr?: string;
  ar?: string;
  en?: string;
}

export interface ParsedPlat {
  nom: string | TraductionMultilingue;
  description?: string | TraductionMultilingue;
  nom_multilingue?: TraductionMultilingue;
  description_multilingue?: TraductionMultilingue;
  prix: number | null;
  allergenes?: string[];
  tags?: string[];
  incertitude?: 'prix_manquant' | 'ligne_bruitee';
}

export interface ParsedCategorie {
  nom: string | TraductionMultilingue;
  nom_multilingue?: TraductionMultilingue;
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
  menuId?: string | null;
  status: JobStatus;
  statut?: JobStatus;
  ocr_raw_text: string | null;
  structured_data?: StructurationResult | null;
  cout_ia_estime?: number | null;
  error_message?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlatPreview {
  id: string;
  nom: string;
  nom_multilingue?: TraductionMultilingue;
  description?: string;
  description_multilingue?: TraductionMultilingue;
  prix: number | null;
  allergenes?: string[];
  tags?: string[];
}

export interface CategoriePreview {
  id: string;
  nom: string;
  nom_multilingue?: TraductionMultilingue;
  ordre: number;
  plats: PlatPreview[];
}

export interface MenuPreviewResponse {
  id: string;
  nom: string;
  nom_multilingue?: TraductionMultilingue;
  devise?: string;
  statut: string;
  imagePath?: string | null;
  categories: CategoriePreview[];
}

export interface UpdatePlatPayload {
  nom?: string;
  description?: string;
  prix?: number | null;
  tags?: string[];
  allergenes?: string[];
}

