import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ImageGenerationJobData } from './image-generation.processor';
import { Plat } from '../menu/entities/plat.entity';

@Injectable()
export class ImageGenerationService {
  private readonly logger = new Logger(ImageGenerationService.name);

  constructor(
    @InjectQueue('image-generation')
    private readonly imageQueue: Queue,
  ) {}

  /**
   * Ajoute un job de génération d'image pour un plat individuel.
   */
  async enqueueImageGeneration(data: ImageGenerationJobData) {
    try {
      const job = await this.imageQueue.add('generate-image-job', data, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 100,
        removeOnFail: 500,
      });

      this.logger.log(
        `[BullMQ] Job #${job.id} enfilé avec succès dans 'image-generation' pour le plat '${data.platNom}' (ID: ${data.platId})`,
      );
      return job;
    } catch (error: any) {
      this.logger.error(
        `[BullMQ] Échec de l'ajout du job dans 'image-generation' pour le plat '${data.platNom}': ${error?.message}`,
      );
      throw error;
    }
  }

  /**
   * Identifie tous les plats d'une liste qui n'ont pas d'image_url et enfile un job BullMQ pour chacun.
   */
  async enqueuePlatsWithoutImage(plats: Plat[], categorieNom?: string): Promise<number> {
    let enqueuedCount = 0;

    for (const plat of plats) {
      if (!plat.imageUrl) {
        const nomFr =
          typeof plat.nom === 'object' && plat.nom
            ? plat.nom.fr || plat.nom.en || 'Plat sans nom'
            : String(plat.nom || 'Plat sans nom');

        const descFr =
          typeof plat.description === 'object' && plat.description
            ? plat.description.fr || plat.description.en || ''
            : String(plat.description || '');

        await this.enqueueImageGeneration({
          platId: plat.id,
          platNom: nomFr,
          description: descFr,
          categorieNom: categorieNom || plat.categorie?.nom?.fr,
        });

        enqueuedCount++;
      }
    }

    this.logger.log(
      `[BullMQ] ${enqueuedCount} plat(s) sans photo enfilé(s) dans la queue 'image-generation'.`,
    );

    return enqueuedCount;
  }
}
