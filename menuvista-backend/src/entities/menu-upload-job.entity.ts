import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum JobStatut {
  RECU = 'recu',
  EN_COURS = 'en_cours',
  TERMINE = 'termine',
  ECHEC = 'echec',
}

@Entity('menu_upload_jobs')
export class MenuUploadJob {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'original_filename', type: 'varchar', length: 255 })
  originalFilename!: string;

  @Column({ name: 'file_path', type: 'varchar', length: 500 })
  filePath!: string;

  @Column({ name: 'mime_type', type: 'varchar', length: 100 })
  mimeType!: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: JobStatut.RECU,
  })
  statut!: JobStatut;

  @Column({ name: 'ocr_raw_text', type: 'text', nullable: true })
  ocrRawText!: string | null;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
