import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { OcrService } from '../ocr/ocr.service';
import { MenuUploadJob, JobStatut } from '../../entities/menu-upload-job.entity';
import { UPLOAD_DIR } from '../../common/constants';
import { logger } from '../../common/utils/logger';
import { JobStatusResponse, UploadMenuResponse } from './interfaces/upload.interface';

@Injectable()
export class UploadService {
  private readonly uploadPath: string;

  constructor(
    @InjectRepository(MenuUploadJob)
    private readonly jobRepository: Repository<MenuUploadJob>,
    private readonly ocrService: OcrService,
  ) {
    this.uploadPath = join(process.cwd(), UPLOAD_DIR);
    this.ensureUploadDir();
  }

  private ensureUploadDir(): void {
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
      logger.debug('Dossier uploads créé', { path: this.uploadPath });
    }
  }

  /**
   * Crée un job en base et démarre le traitement OCR asynchrone.
   * Retourne immédiatement le jobId au client.
   */
  async handleUpload(file: Express.Multer.File): Promise<UploadMenuResponse> {
    if (!file) {
      throw new BadRequestException('Aucun fichier image fourni');
    }

    try {
      const job = this.jobRepository.create({
        originalFilename: file.originalname,
        filePath: file.path,
        mimeType: file.mimetype,
        statut: JobStatut.EN_COURS,
        ocrRawText: null,
        errorMessage: null,
      });

      const savedJob = await this.jobRepository.save(job);

      // Traitement OCR asynchrone non-bloquant
      this.processOcrAsync(savedJob.id, file.path);

      return {
        jobId: savedJob.id,
        statut: savedJob.statut,
        message: 'Upload réussi, traitement OCR en cours',
      };
    } catch (error) {
      logger.error("Erreur lors de la création du job d'upload", {
        error: error instanceof Error ? error.message : String(error),
      });
      throw new InternalServerErrorException(
        "Impossible de créer le job d'upload",
      );
    }
  }

  /**
   * Récupère le statut et les détails d'un job d'upload.
   */
  async getJobStatus(jobId: string): Promise<JobStatusResponse> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });

    if (!job) {
      throw new NotFoundException(`Job d'upload non trouvé avec l'id: ${jobId}`);
    }

    return {
      jobId: job.id,
      statut: job.statut,
      ocr_raw_text: job.ocrRawText,
      error_message: job.errorMessage,
      created_at: job.createdAt,
      updated_at: job.updatedAt,
    };
  }

  /**
   * Exécute l'OCR en arrière-plan et met à jour le statut du job.
   */
  private processOcrAsync(jobId: string, imagePath: string): void {
    void (async () => {
      try {
        const result = await this.ocrService.extractText(imagePath);
        const extractedText = result.text ? result.text.trim() : '';

        if (!extractedText) {
          await this.jobRepository.update(jobId, {
            statut: JobStatut.ECHEC,
            errorMessage: 'Texte vide extrait par l\'OCR',
          });
          logger.warn('OCR terminé avec un texte vide', { jobId });
          return;
        }

        await this.jobRepository.update(jobId, {
          statut: JobStatut.TERMINE,
          ocrRawText: extractedText,
          errorMessage: null,
        });

        logger.info('Job d\'upload mis à jour avec succès après OCR', { jobId });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        await this.jobRepository.update(jobId, {
          statut: JobStatut.ECHEC,
          errorMessage: message || 'Échec de l\'extraction OCR',
        });
        logger.error('Échec de l\'OCR pour le job', { jobId, error: message });
      }
    })();
  }
}
