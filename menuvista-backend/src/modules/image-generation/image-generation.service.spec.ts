import { Test, TestingModule } from '@nestjs/testing';
import { getQueueToken } from '@nestjs/bullmq';
import { ImageGenerationService } from './image-generation.service';
import { Plat } from '../menu/entities/plat.entity';

describe('ImageGenerationService (S4-01)', () => {
  let service: ImageGenerationService;
  let mockQueue: any;

  beforeEach(async () => {
    mockQueue = {
      add: jest.fn().mockResolvedValue({ id: 'job-123' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImageGenerationService,
        {
          provide: getQueueToken('image-generation'),
          useValue: mockQueue,
        },
      ],
    }).compile();

    service = module.get<ImageGenerationService>(ImageGenerationService);
  });

  it('devrait être défini', () => {
    expect(service).toBeDefined();
  });

  it('devrait enfiler un job de génération d\'image pour un plat avec succès', async () => {
    const jobData = {
      platId: 'plat-uuid-1',
      platNom: 'Tajine de Poulet aux Olives',
      description: 'Délicieux tajine marocain traditionnel',
      categorieNom: 'Plats Principaux',
    };

    const result = await service.enqueueImageGeneration(jobData);

    expect(mockQueue.add).toHaveBeenCalledWith(
      'generate-image-job',
      jobData,
      expect.objectContaining({
        attempts: 3,
        backoff: expect.objectContaining({ type: 'exponential', delay: 2000 }),
      }),
    );
    expect(result.id).toBe('job-123');
  });

  it('devrait identifier et enfiler uniquement les plats sans imageUrl', async () => {
    const mockPlats: Partial<Plat>[] = [
      {
        id: 'plat-1',
        nom: { fr: 'Couscous Royal', ar: 'كسكس', en: 'Royal Couscous' },
        description: { fr: 'Couscous avec légumes', ar: '', en: '' },
        imageUrl: null,
      },
      {
        id: 'plat-2',
        nom: { fr: 'Pizza Margherita', ar: 'بيتزا', en: 'Margherita' },
        description: { fr: 'Pizza tomate fromage', ar: '', en: '' },
        imageUrl: 'https://cloudinary.com/existing-image.jpg',
      },
      {
        id: 'plat-3',
        nom: { fr: 'Thé à la menthe', ar: 'شاي', en: 'Mint Tea' },
        description: { fr: 'Thé traditionnel', ar: '', en: '' },
        imageUrl: null,
      },
    ];

    const enqueuedCount = await service.enqueuePlatsWithoutImage(
      mockPlats as Plat[],
      'Boissons & Plats',
    );

    expect(enqueuedCount).toBe(2);
    expect(mockQueue.add).toHaveBeenCalledTimes(2);
  });
});
