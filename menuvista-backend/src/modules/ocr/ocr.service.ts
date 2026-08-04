import {
  Injectable,
  InternalServerErrorException,
  OnModuleDestroy,
  Optional,
} from '@nestjs/common';
import { createWorker, Worker } from 'tesseract.js';
import { OCR_LANGUAGES } from '../../common/constants';
import { logger } from '../../common/utils/logger';
import { OcrResult } from './interfaces/ocr.interface';
import { ImagePreprocessService } from './image-preprocess.service';
import { OcrPreprocessorService } from './ocr-preprocessor.service';

@Injectable()
export class OcrService implements OnModuleDestroy {
  private worker: Worker | null = null;
  private readonly preprocessor: OcrPreprocessorService;

  constructor(
    private readonly imagePreprocessService: ImagePreprocessService,
    @Optional() ocrPreprocessorService?: OcrPreprocessorService,
  ) {
    this.preprocessor = ocrPreprocessorService ?? new OcrPreprocessorService();
  }

  /**
   * Initialise le worker Tesseract avec les langues fra+ara+eng et la configuration PSM AUTO.
   */
  private async getWorker(): Promise<Worker> {
    if (!this.worker) {
      logger.debug('Initialisation du worker Tesseract avec optimisation PSM AUTO', {
        languages: OCR_LANGUAGES,
      });
      this.worker = await createWorker(OCR_LANGUAGES);

      // Configuration Tesseract AUTO (mode 3) + conservation des espaces inter-mots
      await this.worker.setParameters({
        tessedit_pageseg_mode: '3' as unknown as import('tesseract.js').PSM, // Fully automatic page segmentation (menus)
        preserve_interword_spaces: '1',
      });
    }
    return this.worker;
  }

  /**
   * Extrait le texte d'une image de menu via Tesseract.js après prétraitement et nettoyage.
   */
  async extractText(imagePath: string): Promise<OcrResult> {
    let processedImagePath = imagePath;

    try {
      // 1. Prétraitement de l'image (niveaux de gris, contraste, netteté)
      processedImagePath = await this.imagePreprocessService.preprocessImage(
        imagePath,
      );

      // 2. Execution Tesseract OCR sur l'image nettoyée
      const worker = await this.getWorker();
      const result = await worker.recognize(processedImagePath);

      const rawRecognizedText = result.data.text.trim();
      const confidence = result.data.confidence;

      const cleanResult = this.preprocessor.cleanText(rawRecognizedText);
      const text = typeof cleanResult === 'string' ? cleanResult : cleanResult.cleaned;

      logger.info('OCR terminé avec succès après prétraitement et nettoyage', {
        originalImagePath: imagePath,
        processedImagePath,
        textLength: text.length,
        confidence,
      });

      return {
        text,
        confidence,
        language: OCR_LANGUAGES,
      };
    } catch (error) {
      logger.error('Erreur OCR Tesseract', {
        imagePath,
        processedImagePath,
        error: error instanceof Error ? error.message : String(error),
      });
      throw new InternalServerErrorException(
        "Impossible d'extraire le texte de l'image",
      );
    } finally {
      // 3. Suppression de l'image temporaire nettoyée
      this.imagePreprocessService.cleanupProcessedImage(
        processedImagePath,
        imagePath,
      );
    }
  }

  /** Libère les ressources Tesseract à l'arrêt de l'application. */
  async onModuleDestroy(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      logger.debug('Worker Tesseract terminé');
    }
  }
}
