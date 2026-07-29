/** Traduction multilingue générique { ar, fr, en }. */
export interface TraductionMultilingue {
  ar?: string;
  fr?: string;
  en?: string;
}

/** Statuts du pipeline Smart Menu Setup. */
export enum MenuStatut {
  PENDING_OCR = 'PENDING_OCR',
  OCR_COMPLETED = 'OCR_COMPLETED',
  PENDING_STRUCTURATION = 'PENDING_STRUCTURATION',
  STRUCTURED = 'STRUCTURED',
  ENRICHED = 'ENRICHED',
  EN_REVISION = 'EN_REVISION',
  PUBLIE = 'PUBLIE',
  ARCHIVE = 'ARCHIVE',
  ERREUR = 'ERREUR',
}

/** Statut d'un plat individuel. */
export enum StatutPlat {
  ACTIF = 'actif',
  INDISPONIBLE = 'indisponible',
  ARCHIVE = 'archive',
}

export interface MenuMetadata {
  langue_originale?: string;
  source: 'upload' | 'api';
  mimeType?: string;
  originalFilename?: string;
}

/** @deprecated Utiliser TraductionMultilingue à la place. */
export interface MenuTraductions {
  fr?: string;
  ar?: string;
  en?: string;
}

export interface MenuResponse {
  id: string;
  nom: TraductionMultilingue;
  statut: MenuStatut;
  imagePath?: string;
  ocrText?: string;
  createdAt: Date;
}
