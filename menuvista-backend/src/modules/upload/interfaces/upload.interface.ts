import { JobStatut } from '../../../entities/menu-upload-job.entity';

/** Réponse renvoyée lors du POST /api/v1/menus/upload */
export interface UploadMenuResponse {
  jobId: string;
  status: JobStatut | string;
  statut: JobStatut | string;
  message: string;
}

/** Réponse renvoyée lors du GET /api/v1/menus/jobs/:jobId */
export interface JobStatusResponse {
  jobId: string;
  menuId?: string | null;
  status?: JobStatut | string;
  statut: JobStatut | string;
  ocr_raw_text: string | null;
  structured_data?: any | null;
  cout_ia_estime?: number | null;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
}

