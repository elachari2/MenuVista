import { Module } from '@nestjs/common';
import { StructurationService } from './structuration.service';

@Module({
  providers: [StructurationService],
  exports: [StructurationService],
})
export class StructurationModule {}
