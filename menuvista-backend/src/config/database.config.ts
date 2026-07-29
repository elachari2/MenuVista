import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Menu } from '../modules/menu/entities/menu.entity';
import { Categorie } from '../modules/menu/entities/categorie.entity';
import { Plat } from '../modules/menu/entities/plat.entity';
import { MenuUploadJob } from '../entities/menu-upload-job.entity';
import { Restaurant } from '../modules/restaurant/entities/restaurant.entity';

/**
 * Configuration TypeORM pour PostgreSQL.
 * synchronize: true uniquement en dev — désactiver en production.
 */
export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'menuvista',
  password: process.env.DB_PASSWORD || 'menuvista123',
  database: process.env.DB_NAME || 'menuvista_db',
  entities: [Restaurant, Menu, Categorie, Plat, MenuUploadJob],
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV !== 'production',
});
