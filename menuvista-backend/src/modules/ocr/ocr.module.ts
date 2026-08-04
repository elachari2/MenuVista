import { Module } from '@nestjs/common';
import { OcrService } from './ocr.service';
import { ImagePreprocessService } from './image-preprocess.service';
import { OcrPreprocessorService } from './ocr-preprocessor.service';

@Module({
  providers: [OcrService, ImagePreprocessService, OcrPreprocessorService],
  exports: [OcrService, ImagePreprocessService, OcrPreprocessorService],
})
export class OcrModule {}
