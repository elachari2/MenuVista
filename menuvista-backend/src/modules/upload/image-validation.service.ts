import { Injectable, BadRequestException } from '@nestjs/common';
import { existsSync, unlinkSync } from 'fs';
import sharp from 'sharp';
import { logger } from '../../common/utils/logger';

const ALLOWED_SHARP_FORMATS = ['jpeg', 'jpg', 'png', 'webp'];

@Injectable()
export class ImageValidationService {
  /**
   * Vérifie l'intégrité d'un fichier image uploadé via les Magic Bytes (Sharp).
   * Supprime le fichier et lève une BadRequestException si invalide ou corrompu.
   */
  async validateImageFile(filePath: string, fileSize: number): Promise<void> {
    if (fileSize === 0) {
      this.deleteFile(filePath);
      throw new BadRequestException('Le fichier image téléversé est vide');
    }

    try {
      const metadata = await sharp(filePath).metadata();
      if (!metadata.format || !ALLOWED_SHARP_FORMATS.includes(metadata.format)) {
        this.deleteFile(filePath);
        throw new BadRequestException(
          'Format d\'image non supporté ou fichier corrompu. Formats acceptés : JPEG, PNG',
        );
      }
      logger.debug('Validation image réussie', { filePath, format: metadata.format });
    } catch (err: any) {
      if (err instanceof BadRequestException) throw err;
      this.deleteFile(filePath);
      logger.warn('Validation magic bytes échouée', { filePath, error: err.message });
      throw new BadRequestException('Fichier image invalide ou corrompu');
    }
  }

  private deleteFile(filePath: string): void {
    try {
      if (existsSync(filePath)) {
        unlinkSync(filePath);
      }
    } catch {
      // Ignorer les erreurs de suppression
    }
  }
}
