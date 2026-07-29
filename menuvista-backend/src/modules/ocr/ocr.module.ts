import { Module } from '@nestjs/common';
import { OcrService } from './ocr.service';
import { ImagePreprocessService } from './image-preprocess.service';

@Module({
  providers: [OcrService, ImagePreprocessService],
  exports: [OcrService, ImagePreprocessService],
})
export class OcrModule {}
