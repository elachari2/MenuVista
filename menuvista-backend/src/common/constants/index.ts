/** Types MIME autorisés pour l'upload de menus papier. */
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/jpg',
] as const;

/** Taille maximale d'un fichier uploadé (5 Mo). */
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

/** Langues OCR Tesseract : français, arabe, anglais. */
export const OCR_LANGUAGES = 'fra+ara+eng';

/** Dossier local de stockage des images uploadées. */
export const UPLOAD_DIR = 'uploads';
