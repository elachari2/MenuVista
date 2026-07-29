import { Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { existsSync, unlinkSync } from 'fs';
import { extname } from 'path';
import { logger } from '../../common/utils/logger';

@Injectable()
export class ImagePreprocessService {
  /**
   * Applique un pipeline de nettoyage d'image optimisé pour la reconnaissance OCR :
   * 1. Redimensionnement haute définition (largeur min 2000px)
   * 2. Passage en niveaux de gris (grayscale)
   * 3. Accentuation des contrastes (normalize)
   * 4. Filtre de netteté des contours (sharpen)
   * 5. Seuillage binaire (thresholding) pour isoler les caractères sombres du fond
   *
   * @param inputPath Chemin de l'image originale uploadée
   * @returns Chemin du fichier temporaire optimisé pour Tesseract
   */
  async preprocessImage(inputPath: string): Promise<string> {
    const ext = extname(inputPath);
    const outputPath = inputPath.replace(ext, `.processed${ext}`);

    try {
      logger.debug('Début du prétraitement Sharp de l\'image', { inputPath, outputPath });

      const metadata = await sharp(inputPath).metadata();
      const currentWidth = metadata.width || 1000;

      // Déterminer si le redimensionnement est utile (largeur min conseillée pour Tesseract : 2000px)
      const targetWidth = Math.max(currentWidth, 2200);

      await sharp(inputPath)
        .resize({ width: targetWidth, withoutEnlargement: false })
        .grayscale()
        .normalize()
        .sharpen({ sigma: 1.0 })
        .toFile(outputPath);

      logger.info('Prétraitement d\'image Sharp réussi', {
        inputPath,
        outputPath,
        targetWidth,
      });

      return outputPath;
    } catch (error) {
      logger.warn('Échec du prétraitement Sharp, basculement sur l\'image originale', {
        inputPath,
        error: error instanceof Error ? error.message : String(error),
      });
      // En cas d'erreur de prétraitement, on retourne l'image originale de secours
      return inputPath;
    }
  }

  /**
   * Nettoie le fichier image temporaire prétraité sur le disque après analyse OCR.
   */
  cleanupProcessedImage(processedPath: string, originalPath: string): void {
    if (processedPath !== originalPath && existsSync(processedPath)) {
      try {
        unlinkSync(processedPath);
        logger.debug('Fichier temporaire prétraité supprimé', { processedPath });
      } catch (err) {
        logger.warn('Impossible de supprimer le fichier temporaire prétraité', {
          processedPath,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }
}
