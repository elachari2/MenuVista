import { JobStatut } from '../../../entities/menu-upload-job.entity';

export interface UploadMenuResponse {
  jobId: string;
  statut: JobStatut;
  message: string;
}

export interface JobStatusResponse {
  jobId: string;
  statut: JobStatut;
  ocr_raw_text: string | null;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
}
