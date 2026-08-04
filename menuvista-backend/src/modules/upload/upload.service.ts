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
import { LlmService } from '../llm/llm.service';
import { MenuService } from '../menu/menu.service';
import { MenuUploadJob, JobStatut } from '../../entities/menu-upload-job.entity';
import { UPLOAD_DIR } from '../../common/constants';
import { logger } from '../../common/utils/logger';
import { JobStatusResponse, UploadMenuResponse } from './interfaces/upload.interface';

/**
 * Service gérant le cycle de vie des uploads de photos de menus,
 * l'enregistrement des jobs en base et le déclenchement asynchrone de l'OCR.
 */
@Injectable()
export class UploadService {
  private readonly uploadPath: string;

  constructor(
    @InjectRepository(MenuUploadJob)
    private readonly jobRepository: Repository<MenuUploadJob>,
    private readonly llmService: LlmService,
    private readonly menuService: MenuService,
  ) {
    this.uploadPath = join(process.cwd(), UPLOAD_DIR);
    this.ensureUploadDir();
  }

  /** S'assure que le dossier de stockage temporaire des images existe sur le disque. */
  private ensureUploadDir(): void {
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
      logger.debug('Dossier uploads créé', { path: this.uploadPath });
    }
  }

  /**
   * Crée un job d'upload en base de données et initialise le traitement OCR en arrière-plan.
   * Renvoyé immédiatement au client avec le jobId.
   *
   * @param file Fichier transmis via Multer
   * @returns Réponse d'upload contenant le jobId et le statut initial
   */
  async handleUpload(file: Express.Multer.File): Promise<UploadMenuResponse> {
    if (!file) {
      throw new BadRequestException('Aucun fichier image fourni');
    }

    try {
      const job = this.jobRepository.create({
        image_url: file.path,
        originalFilename: file.originalname,
        filePath: file.path,
        mimeType: file.mimetype,
        statut: JobStatut.EN_COURS,
        ocr_raw_text: null,
        structured_data: null,
        cout_ia_estime: null,
        errorMessage: null,
      });

      const savedJob = await this.jobRepository.save(job);

      // Traitement OCR asynchrone non-bloquant
      this.processOcrAsync(savedJob.id, file.path);

      return {
        jobId: savedJob.id,
        status: savedJob.statut,
        statut: savedJob.statut,
        message: 'Upload reçu, traitement en cours',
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
   * Récupère le statut et le résultat brut d'un job à partir de son UUID.
   *
   * @param jobId UUID v4 du job
   * @returns Détails et état du job d'upload
   */
  async getJobStatus(jobId: string): Promise<JobStatusResponse> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });

    if (!job) {
      throw new NotFoundException(`Job d'upload non trouvé avec l'id: ${jobId}`);
    }

    const menu = await this.menuService.findByJobId(jobId);

    return {
      jobId: job.id,
      menuId: menu?.id ?? null,
      status: job.statut,
      statut: job.statut,
      ocr_raw_text: job.ocr_raw_text,
      structured_data: job.structured_data,
      cout_ia_estime: job.cout_ia_estime,
      error_message: job.errorMessage ?? null,
      created_at: job.created_at,
      updated_at: job.updated_at,
    };
  }

  /**
   * Exécute l'analyse OCR en tâche de fond et met à jour l'enregistrement PostgreSQL.
   *
   * @param jobId Identifiant du job à mettre à jour
   * @param imagePath Chemin d'accès vers le fichier image sur le disque
   */
  private processOcrAsync(jobId: string, imagePath: string): void {
    void (async () => {
      let createdMenuId: string | null = null;
      try {
        // Extraction complète (Texte + Structure) 100% directe via Vision LLM
        const visionResult = await this.llmService.structureMenuFromImage(imagePath);

        const job = await this.jobRepository.findOne({ where: { id: jobId } });
        const menuNom = job?.originalFilename
          ? job.originalFilename.replace(/\.[^/.]+$/, '')
          : 'Menu du restaurant';

        const createdMenu = await this.menuService.createFromUpload(
          { fr: menuNom },
          imagePath,
          {
            source: 'upload',
            originalFilename: job?.originalFilename,
            mimeType: job?.mimeType,
          },
          jobId,
        );
        createdMenuId = createdMenu.id;

        await this.menuService.updateOcrResult(createdMenu.id, visionResult.raw_text);

        await this.menuService.saveStructuredMenu(
          createdMenu.id,
          visionResult.structured_data,
          visionResult.devise,
          visionResult.enriched_dto,
        );

        await this.jobRepository.update(jobId, {
          statut: JobStatut.TERMINE,
          ocr_raw_text: visionResult.raw_text,
          structured_data: visionResult.structured_data as any,
          errorMessage: null,
        });

        logger.info(
          'Job d\'upload et Menu structuré sauvegardés avec succès',
          { jobId, menuId: createdMenu.id },
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (createdMenuId) {
          await this.menuService.markAsError(createdMenuId, message).catch(() => {});
        }
        await this.jobRepository.update(jobId, {
          statut: JobStatut.ECHEC,
          errorMessage: message || 'Échec de l\'extraction Vision LLM',
        });
        logger.error('Échec de la structuration Vision pour le job', { jobId, error: message });
      }
    })();
  }
}

