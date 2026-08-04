import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { ImageValidationService } from './image-validation.service';
import { JobStatut } from '../../entities/menu-upload-job.entity';

describe('UploadController', () => {
  let controller: UploadController;
  let service: any;
  let imageValidationService: any;

  const mockUploadService = {
    handleUpload: jest.fn(),
    getJobStatus: jest.fn(),
  };

  const mockImageValidationService = {
    validateImageFile: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UploadController],
      providers: [
        {
          provide: UploadService,
          useValue: mockUploadService,
        },
        {
          provide: ImageValidationService,
          useValue: mockImageValidationService,
        },
      ],
    }).compile();

    controller = module.get<UploadController>(UploadController);
    service = module.get<UploadService>(UploadService);
    imageValidationService = module.get<ImageValidationService>(ImageValidationService);
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  describe('uploadMenu', () => {
    it('devrait valider le fichier et appeler service.handleUpload si le fichier est présent', async () => {
      const mockFile = {
        originalname: 'test.jpg',
        path: 'uploads/test.jpg',
        mimetype: 'image/jpeg',
        size: 5000,
      } as Express.Multer.File;

      const expectedResponse = {
        jobId: '123e4567-e89b-12d3-a456-426614174000',
        statut: JobStatut.EN_COURS,
        message: 'Upload réussi, traitement OCR en cours',
      };

      mockUploadService.handleUpload.mockResolvedValue(expectedResponse);

      const result = await controller.uploadMenu(mockFile);

      expect(mockImageValidationService.validateImageFile).toHaveBeenCalledWith(
        'uploads/test.jpg',
        5000,
      );
      expect(mockUploadService.handleUpload).toHaveBeenCalledWith(mockFile);
      expect(result).toEqual(expectedResponse);
    });

    it('devrait lever une BadRequestException si le fichier est indéfini', async () => {
      await expect(controller.uploadMenu(undefined)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('devrait lever une BadRequestException si le fichier est null', async () => {
      await expect(controller.uploadMenu(null as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('devrait propager une BadRequestException si la validation magic bytes échoue', async () => {
      const mockFile = {
        originalname: 'virus.jpg',
        path: 'uploads/virus.jpg',
        mimetype: 'image/jpeg',
        size: 1000,
      } as Express.Multer.File;

      mockImageValidationService.validateImageFile.mockRejectedValueOnce(
        new BadRequestException('Fichier image invalide ou corrompu'),
      );

      await expect(controller.uploadMenu(mockFile)).rejects.toThrow(BadRequestException);
      expect(mockUploadService.handleUpload).not.toHaveBeenCalled();
    });
  });

  describe('getJobStatus', () => {
    it('devrait retourner les détails du job via le service', async () => {
      const jobId = '123e4567-e89b-12d3-a456-426614174000';
      const expectedResult = {
        jobId,
        statut: JobStatut.TERMINE,
        ocr_raw_text: 'Texte extrait',
        error_message: null,
        created_at: new Date(),
        updated_at: new Date(),
      };

      mockUploadService.getJobStatus.mockResolvedValue(expectedResult);

      const result = await controller.getJobStatus(jobId);

      expect(mockUploadService.getJobStatus).toHaveBeenCalledWith(jobId);
      expect(result).toEqual(expectedResult);
    });
  });
});
