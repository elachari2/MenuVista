import {
  Injectable,
  InternalServerErrorException,
  OnModuleDestroy,
} from '@nestjs/common';
import { createWorker, Worker } from 'tesseract.js';
import { OCR_LANGUAGES } from '../../common/constants';
import { logger } from '../../common/utils/logger';
import { OcrResult } from './interfaces/ocr.interface';

@Injectable()
export class OcrService implements OnModuleDestroy {
  private worker: Worker | null = null;

  /**
   * Initialise le worker Tesseract avec les langues fra+ara+eng.
   * Le worker est réutilisé entre les appels pour optimiser les performances.
   */
  private async getWorker(): Promise<Worker> {
    if (!this.worker) {
      logger.debug('Initialisation du worker Tesseract', {
        languages: OCR_LANGUAGES,
      });
      this.worker = await createWorker(OCR_LANGUAGES);
    }
    return this.worker;
  }

  /**
   * Extrait le texte d'une image de menu via Tesseract.js.
   * @param imagePath Chemin absolu ou relatif vers l'image
   */
  async extractText(imagePath: string): Promise<OcrResult> {
    try {
      const worker = await this.getWorker();
      const result = await worker.recognize(imagePath);

      const text = result.data.text.trim();
      const confidence = result.data.confidence;

      logger.info('OCR terminé', {
        imagePath,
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
        error: error instanceof Error ? error.message : String(error),
      });
      throw new InternalServerErrorException(
        "Impossible d'extraire le texte de l'image",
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
