import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { ImageValidationService } from './image-validation.service';
import { MenuUploadJob } from '../../entities/menu-upload-job.entity';
import { LlmModule } from '../llm/llm.module';
import { MenuModule } from '../menu/menu.module';

@Module({
  imports: [TypeOrmModule.forFeature([MenuUploadJob]), LlmModule, MenuModule],
  controllers: [UploadController],
  providers: [UploadService, ImageValidationService],
  exports: [UploadService],
})
export class UploadModule {}

