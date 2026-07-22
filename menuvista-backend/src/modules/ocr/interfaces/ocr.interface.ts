export interface OcrResult {
  text: string;
  confidence: number;
  language: string;
}

export interface OcrOptions {
  languages?: string;
}
