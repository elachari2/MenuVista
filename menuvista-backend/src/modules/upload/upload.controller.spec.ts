import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { JobStatut } from '../../entities/menu-upload-job.entity';

describe('UploadController', () => {
  let controller: UploadController;
  let service: any;

  const mockUploadService = {
    handleUpload: jest.fn(),
    getJobStatus: jest.fn(),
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
      ],
    }).compile();

    controller = module.get<UploadController>(UploadController);
    service = module.get<UploadService>(UploadService);
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  describe('uploadMenu', () => {
    it('devrait appeler service.handleUpload si le fichier est présent', async () => {
      const mockFile = {
        originalname: 'test.jpg',
        path: 'uploads/test.jpg',
        mimetype: 'image/jpeg',
      } as Express.Multer.File;

      const expectedResponse = {
        jobId: '123e4567-e89b-12d3-a456-426614174000',
        statut: JobStatut.EN_COURS,
        message: 'Upload réussi, traitement OCR en cours',
      };

      mockUploadService.handleUpload.mockResolvedValue(expectedResponse);

      const result = await controller.uploadMenu(mockFile);

      expect(mockUploadService.handleUpload).toHaveBeenCalledWith(mockFile);
      expect(result).toEqual(expectedResponse);
    });

    it('devrait lever une BadRequestException si le fichier est indéfini', async () => {
      await expect(controller.uploadMenu(undefined)).rejects.toThrow(
        BadRequestException,
      );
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
