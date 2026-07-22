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

@Entity('categories')
export class Categorie {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  nom: string;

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
