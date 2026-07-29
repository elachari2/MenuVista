import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig } from './config/database.config';
import { UploadModule } from './modules/upload/upload.module';
import { MenuModule } from './modules/menu/menu.module';
import { OcrModule } from './modules/ocr/ocr.module';
import { StructurationModule } from './modules/structuration/structuration.module';
import { LlmModule } from './modules/llm/llm.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: databaseConfig,
    }),
    MenuModule,
    UploadModule,
    OcrModule,
    StructurationModule,
    LlmModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
