import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UploadService } from './upload.service';
import { LlmService } from '../llm/llm.service';
import { MenuUploadJob, JobStatut } from '../../entities/menu-upload-job.entity';

import { MenuService } from '../menu/menu.service';

describe('UploadService', () => {
  let service: UploadService;
  let repository: any;
  let llmService: any;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const mockLlmService = {
    structureMenuFromImage: jest.fn(),
  };

  const mockMenuService = {
    createFromUpload: jest.fn().mockResolvedValue({ id: 'menu-123' }),
    saveStructuredMenu: jest.fn().mockResolvedValue({ id: 'menu-123' }),
    updateOcrResult: jest.fn().mockResolvedValue({ id: 'menu-123' }),
    findByJobId: jest.fn().mockResolvedValue({ id: 'menu-123' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UploadService,
        {
          provide: getRepositoryToken(MenuUploadJob),
          useValue: mockRepository,
        },
        {
          provide: LlmService,
          useValue: mockLlmService,
        },
        {
          provide: MenuService,
          useValue: mockMenuService,
        },
      ],
    }).compile();

    service = module.get<UploadService>(UploadService);
    repository = module.get(getRepositoryToken(MenuUploadJob));
    llmService = module.get<LlmService>(LlmService);
  });

  it('devrait être défini', () => {
    expect(service).toBeDefined();
  });

  describe('handleUpload', () => {
    it('devrait lever une BadRequestException si aucun fichier n\'est fourni', async () => {
      await expect(service.handleUpload(null as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('devrait créer un job et retourner le jobId immédiatement', async () => {
      const mockFile = {
        originalname: 'menu.png',
        path: 'uploads/menu.png',
        mimetype: 'image/png',
      } as Express.Multer.File;

      const mockJob = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        image_url: 'uploads/menu.png',
        originalFilename: 'menu.png',
        filePath: 'uploads/menu.png',
        mimeType: 'image/png',
        statut: JobStatut.EN_COURS,
        ocr_raw_text: null,
        cout_ia_estime: null,
        errorMessage: null,
      };

      mockRepository.create.mockReturnValue(mockJob);
      mockRepository.save.mockResolvedValue(mockJob);
      mockLlmService.structureMenuFromImage.mockResolvedValue({
        raw_text: 'Menu Pizza Pasta',
        structured_data: { categories: [], stats: {} },
      });

      const result = await service.handleUpload(mockFile);

      expect(mockRepository.create).toHaveBeenCalledWith({
        image_url: 'uploads/menu.png',
        originalFilename: 'menu.png',
        filePath: 'uploads/menu.png',
        mimeType: 'image/png',
        statut: JobStatut.EN_COURS,
        ocr_raw_text: null,
        structured_data: null,
        cout_ia_estime: null,
        errorMessage: null,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockJob);
      expect(result).toEqual({
        jobId: mockJob.id,
        status: JobStatut.EN_COURS,
        statut: JobStatut.EN_COURS,
        message: 'Upload reçu, traitement en cours',
      });
    });
  });

  describe('getJobStatus', () => {
    it('devrait retourner le statut d\'un job existant', async () => {
      const dateNow = new Date();
      const mockJob = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        statut: JobStatut.TERMINE,
        ocr_raw_text: 'Texte menu extrait',
        cout_ia_estime: null,
        errorMessage: null,
        created_at: dateNow,
        updated_at: dateNow,
      };

      mockRepository.findOne.mockResolvedValue(mockJob);

      const result = await service.getJobStatus(mockJob.id);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockJob.id },
      });
      expect(result).toEqual({
        jobId: mockJob.id,
        menuId: 'menu-123',
        status: JobStatut.TERMINE,
        statut: JobStatut.TERMINE,
        ocr_raw_text: 'Texte menu extrait',
        structured_data: undefined,
        cout_ia_estime: null,
        error_message: null,
        created_at: mockJob.created_at,
        updated_at: mockJob.updated_at,
      });
    });

    it('devrait lever une NotFoundException si le job n\'existe pas', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.getJobStatus('123e4567-e89b-12d3-a456-426614174000'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});

