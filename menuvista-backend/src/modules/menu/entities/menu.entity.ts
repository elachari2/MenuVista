import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Categorie } from './categorie.entity';
import { MenuStatut, MenuMetadata, MenuTraductions } from '../interfaces/menu.interface';

@Entity('menus')
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  nom: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  restaurant: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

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
  traductions: MenuTraductions | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: MenuMetadata | null;

  @OneToMany(() => Categorie, (categorie) => categorie.menu, { cascade: true })
  categories: Categorie[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
