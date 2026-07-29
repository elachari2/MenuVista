import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Categorie } from './categorie.entity';
import { StatutPlat } from '../interfaces/menu.interface';
import type { TraductionMultilingue } from '../interfaces/menu.interface';

@Entity('plats')
export class Plat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * Nom du plat en plusieurs langues.
   * ex: { ar: "كسكسي", fr: "Couscous Royal", en: "Royal Couscous" }
   */
  @Column({ type: 'jsonb' })
  nom: TraductionMultilingue;

  /** Description multilingue du plat. */
  @Column({ type: 'jsonb', nullable: true })
  description: TraductionMultilingue | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  prix: number | null;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[] | null;

  @Column({ type: 'simple-array', nullable: true })
  allergenes: string[] | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  /** Niveau d'incertitude de l'extraction OCR/IA (ex: "faible", "élevé"). */
  @Column({ type: 'varchar', length: 255, nullable: true })
  incertitude: string | null;

  /**
   * Statut de disponibilité du plat.
   * actif | indisponible | archive
   */
  @Column({
    type: 'enum',
    enum: StatutPlat,
    default: StatutPlat.ACTIF,
  })
  statut: StatutPlat;

  @ManyToOne(() => Categorie, (categorie) => categorie.plats, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'categorie_id' })
  categorie: Categorie;

  @Column({ name: 'categorie_id', type: 'uuid' })
  categorieId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
