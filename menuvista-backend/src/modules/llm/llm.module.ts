import { Module } from '@nestjs/common';
import { LlmService } from './llm.service';
import { OcrModule } from '../ocr/ocr.module';
import { StructurationModule } from '../structuration/structuration.module';

@Module({
  imports: [OcrModule, StructurationModule],
  providers: [LlmService],
  exports: [LlmService],
})
export class LlmModule {}
