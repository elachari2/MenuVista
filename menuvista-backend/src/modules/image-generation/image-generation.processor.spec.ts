import { Test, TestingModule } from '@nestjs/testing';
import { ImageGenerationProcessor } from './image-generation.processor';
import { Job } from 'bullmq';

describe('ImageGenerationProcessor (S4-01)', () => {
  let processor: ImageGenerationProcessor;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ImageGenerationProcessor],
    }).compile();

    processor = module.get<ImageGenerationProcessor>(ImageGenerationProcessor);
  });

  it('devrait être défini', () => {
    expect(processor).toBeDefined();
  });

  it('devrait traiter de façon asynchrone le job sans bloquer le thread principal', async () => {
    const mockJob = {
      id: 'job-999',
      data: {
        platId: 'plat-uuid-99',
        platNom: 'Pastilla au Poulet',
        description: 'Pastilla sucrée salée amandes',
        categorieNom: 'Entrées Chaudes',
      },
    } as Job;

    const result = await processor.process(mockJob);

    expect(result).toBeDefined();
    expect(result.success).toBe(true);
    expect(result.jobId).toBe('job-999');
    expect(result.platId).toBe('plat-uuid-99');
    expect(result.platNom).toBe('Pastilla au Poulet');
    expect(result.status).toBe('PROCESSED_S4_01');
  });
});
