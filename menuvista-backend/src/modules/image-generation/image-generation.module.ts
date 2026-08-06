import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ImageGenerationService } from './image-generation.service';
import { ImageGenerationProcessor } from './image-generation.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'image-generation',
    }),
  ],
  providers: [ImageGenerationService, ImageGenerationProcessor],
  exports: [ImageGenerationService, BullModule],
})
export class ImageGenerationModule {}
