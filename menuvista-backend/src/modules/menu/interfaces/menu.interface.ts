/** Statuts du pipeline Smart Menu Setup. */
export enum MenuStatut {
  PENDING_OCR = 'PENDING_OCR',
  OCR_COMPLETED = 'OCR_COMPLETED',
  PENDING_STRUCTURATION = 'PENDING_STRUCTURATION',
  STRUCTURED = 'STRUCTURED',
  ENRICHED = 'ENRICHED',
  EN_REVISION = 'EN_REVISION',
  PUBLIE = 'PUBLIE',
  ERREUR = 'ERREUR',
}

export interface MenuMetadata {
  langue_originale?: string;
  source: 'upload' | 'api';
  mimeType?: string;
  originalFilename?: string;
}

export interface MenuTraductions {
  fr?: string;
  ar?: string;
  en?: string;
}

export interface MenuResponse {
  id: string;
  nom: string;
  statut: MenuStatut;
  imagePath?: string;
  ocrText?: string;
  createdAt: Date;
}
