import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Menu } from '../../menu/entities/menu.entity';

/** Traduction multilingue générique { ar, fr, en }. */
export interface TraductionMultilingue {
  ar?: string;
  fr?: string;
  en?: string;
}

/**
 * Entité Restaurant.
 * Le nom et la description sont stockés en JSONB multilingue { ar, fr, en }
 * afin d'éviter des tables de traductions supplémentaires.
 */
@Entity('restaurants')
export class Restaurant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Nom du restaurant en plusieurs langues. ex: { ar: "....", fr: "Le Bosphore", en: "..." } */
  @Column({ type: 'jsonb' })
  nom: TraductionMultilingue;

  /** Description multilingue du restaurant. */
  @Column({ type: 'jsonb', nullable: true })
  description: TraductionMultilingue | null;

  /** Adresse physique du restaurant. */
  @Column({ type: 'varchar', length: 500, nullable: true })
  adresse: string | null;

  /** Numéro de téléphone du restaurant. */
  @Column({ type: 'varchar', length: 50, nullable: true })
  telephone: string | null;

  /** Menus associés à ce restaurant. */
  @OneToMany(() => Menu, (menu) => menu.restaurant, { cascade: false })
  menus: Menu[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
