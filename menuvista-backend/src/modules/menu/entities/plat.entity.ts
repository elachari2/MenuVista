import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Categorie } from './categorie.entity';

@Entity('plats')
export class Plat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  nom: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  prix: number | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[] | null;

  @Column({ type: 'simple-array', nullable: true })
  allergenes: string[] | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  incertitude: string | null;

  @ManyToOne(() => Categorie, (categorie) => categorie.plats, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'categorie_id' })
  categorie: Categorie;

  @Column({ name: 'categorie_id', type: 'uuid' })
  categorieId: string;
}
