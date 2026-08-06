import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig } from './config/database.config';
import { UploadModule } from './modules/upload/upload.module';
import { MenuModule } from './modules/menu/menu.module';
import { OcrModule } from './modules/ocr/ocr.module';
import { StructurationModule } from './modules/structuration/structuration.module';
import { LlmModule } from './modules/llm/llm.module';
import { EnrichmentModule } from './modules/enrichment/enrichment.module';
import { ImageGenerationModule } from './modules/image-generation/image-generation.module';
import { BullModule } from '@nestjs/bullmq';
import { redisConfig } from './config/redis.config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: databaseConfig,
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const redisOpts = redisConfig();
        return {
          connection: {
            host: configService.get<string>('REDIS_HOST') || redisOpts.host,
            port: configService.get<number>('REDIS_PORT') || redisOpts.port,
          },
        };
      },
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    MenuModule,
    UploadModule,
    OcrModule,
    StructurationModule,
    LlmModule,
    EnrichmentModule,
    ImageGenerationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
