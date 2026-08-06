import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

export interface ImageGenerationJobData {
  platId: string;
  platNom: string;
  description?: string;
  categorieNom?: string;
  sourceImage?: string;
  forceRegenerate?: boolean;
}

@Processor('image-generation')
export class ImageGenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(ImageGenerationProcessor.name);

  /**
   * Consomme les jobs de la queue 'image-generation' de façon asynchrone (S4-01).
   */
  async process(job: Job<ImageGenerationJobData>): Promise<any> {
    const { platId, platNom, description, categorieNom, forceRegenerate } = job.data;

    this.logger.log(
      `[BullMQ - image-generation] Début du traitement asynchrone du job #${job.id} | Plat: '${platNom}' (ID: ${platId}) | Catégorie: '${categorieNom || 'N/A'}'`,
    );

    // Simulation du délai d'exécution asynchrone (S4-01)
    // S4-02 appellera l'API fal.ai / Ideogram et effectuera l'upload Cloudinary
    await new Promise((resolve) => setTimeout(resolve, 500));

    this.logger.log(
      `[BullMQ - image-generation] Job #${job.id} traité avec succès en arrière-plan pour le plat '${platNom}' (ID: ${platId}).`,
    );

    return {
      success: true,
      jobId: job.id,
      platId,
      platNom,
      status: 'PROCESSED_S4_01',
      timestamp: new Date().toISOString(),
    };
  }
}
