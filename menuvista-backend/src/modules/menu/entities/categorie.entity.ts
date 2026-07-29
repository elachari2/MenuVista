import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Menu } from './menu.entity';
import { Plat } from './plat.entity';
import type { TraductionMultilingue } from '../interfaces/menu.interface';

@Entity('categories')
export class Categorie {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * Nom de la catégorie en plusieurs langues.
   * ex: { ar: "المقبلات", fr: "Entrées", en: "Starters" }
   */
  @Column({ type: 'jsonb' })
  nom: TraductionMultilingue;

  /** Ordre d'affichage de la catégorie dans le menu. */
  @Column({ type: 'int', default: 0 })
  ordre: number;

  @ManyToOne(() => Menu, (menu) => menu.categories, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'menu_id' })
  menu: Menu;

  @Column({ name: 'menu_id', type: 'uuid' })
  menuId: string;

  @OneToMany(() => Plat, (plat) => plat.categorie, { cascade: true })
  plats: Plat[];
}
