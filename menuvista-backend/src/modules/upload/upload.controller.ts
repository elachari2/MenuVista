import {
  Controller,
  Post,
  Get,
  Param,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';
import { UploadService } from './upload.service';
import { ImageValidationService } from './image-validation.service';
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  UPLOAD_DIR,
} from '../../common/constants';

@Controller('menus')
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly imageValidationService: ImageValidationService,
  ) {}

  /**
   * S1-02: POST /api/v1/menus/upload
   * Upload d'une photo de menu (JPG/PNG < 5MB).
   * Retourne immédiatement le jobId pour traitement OCR asynchrone.
   */
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname) || '.jpg';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: MAX_FILE_SIZE_BYTES },
      fileFilter: (_req, file, cb) => {
        const allowedTypes: readonly string[] = ALLOWED_MIME_TYPES;
        if (!allowedTypes.includes(file.mimetype)) {
          cb(
            new BadRequestException(
              'Type de fichier non autorisé. Formats acceptés : JPEG, PNG',
            ),
            false,
          );
          return;
        }
        cb(null, true);
      },
    }),
  )
  async uploadMenu(@UploadedFile() file?: Express.Multer.File) {
    if (!file || !file.path) {
      throw new BadRequestException('Aucun fichier fourni ou format invalide');
    }

    // Validation approfondie des magic bytes via Sharp (sécurité anti-upload malveillant)
    await this.imageValidationService.validateImageFile(file.path, file.size);

    return this.uploadService.handleUpload(file);
  }

  /**
   * S1-04: GET /api/v1/menus/jobs/:jobId
   * Récupère l'avancement et les résultats du traitement OCR d'un job d'upload.
   */
  @Get('jobs/:jobId')
  async getJobStatus(
    @Param('jobId', new ParseUUIDPipe({ version: '4' })) jobId: string,
  ) {
    return this.uploadService.getJobStatus(jobId);
  }
}
