import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Categorie } from './categorie.entity';
import { MenuStatut } from '../interfaces/menu.interface';
import type { MenuMetadata, TraductionMultilingue } from '../interfaces/menu.interface';
import { Restaurant } from '../../restaurant/entities/restaurant.entity';
import { MenuUploadJob } from '../../../entities/menu-upload-job.entity';

@Entity('menus')
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * Nom du menu en plusieurs langues.
   * ex: { ar: "قائمة الطعام", fr: "Menu du jour", en: "Daily menu" }
   */
  @Column({ type: 'jsonb' })
  nom: TraductionMultilingue;

  /** Description multilingue du menu. */
  @Column({ type: 'jsonb', nullable: true })
  description: TraductionMultilingue | null;

  /** Chemin local ou URL CDN de l'image source uploadée. */
  @Column({ type: 'varchar', length: 500, nullable: true })
  imagePath: string | null;

  /** Texte brut extrait par Tesseract.js. */
  @Column({ type: 'text', nullable: true })
  ocrText: string | null;

  @Column({
    type: 'enum',
    enum: MenuStatut,
    default: MenuStatut.PENDING_OCR,
  })
  statut: MenuStatut;

  @Column({ type: 'jsonb', nullable: true })
  metadata: MenuMetadata | null;

  /** Devise monétaire détectée dans le menu (ex: AED, DH, MAD, EUR, $, SAR). */
  @Column({ type: 'varchar', length: 20, default: 'DH' })
  devise: string;

  /** FK vers le restaurant propriétaire. */
  @ManyToOne(() => Restaurant, (restaurant) => restaurant.menus, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant | null;

  @Column({ name: 'restaurant_id', type: 'uuid', nullable: true })
  restaurantId: string | null;

  /** FK vers le job d'upload d'origine pour la traçabilité. */
  @ManyToOne(() => MenuUploadJob, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'menu_upload_job_id' })
  menuUploadJob: MenuUploadJob | null;

  @Column({ name: 'menu_upload_job_id', type: 'uuid', nullable: true })
  menuUploadJobId: string | null;

  @OneToMany(() => Categorie, (categorie) => categorie.menu, { cascade: true })
  categories: Categorie[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
