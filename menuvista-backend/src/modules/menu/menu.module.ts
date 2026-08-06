import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Menu } from './entities/menu.entity';
import { Categorie } from './entities/categorie.entity';
import { Plat } from './entities/plat.entity';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { EnrichmentModule } from '../enrichment/enrichment.module';
import { ImageGenerationModule } from '../image-generation/image-generation.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Menu, Categorie, Plat]),
    EnrichmentModule,
    ImageGenerationModule,
  ],
  controllers: [MenuController],
  providers: [MenuService],
  exports: [MenuService, TypeOrmModule],
})
export class MenuModule {}

