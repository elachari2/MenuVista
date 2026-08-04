import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/** Statuts possibles pour un job d'upload de menu. */
export enum JobStatut {
  RECU = 'recu',
  OCR_EN_COURS = 'ocr_en_cours',
  OCR_TERMINE = 'ocr_termine',
  EN_COURS = 'en_cours',
  TERMINE = 'termine',
  ECHEC = 'echec',
}

/**
 * Entité TypeORM représentant la table 'menu_upload_jobs'.
 * Conserve l'historique et l'état d'avancement des traitements OCR de menus papier.
 */
@Entity('menu_upload_jobs')
export class MenuUploadJob {
  /** Identifiant unique du job (UUID v4) */
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** URL ou chemin d'accès à l'image stockée temporairement */
  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  image_url!: string;

  /** Nom original du fichier uploadé */
  @Column({ name: 'original_filename', type: 'varchar', length: 255, nullable: true })
  originalFilename?: string;

  /** Chemin système du fichier */
  @Column({ name: 'file_path', type: 'varchar', length: 500, nullable: true })
  filePath?: string;

  /** Type MIME du fichier */
  @Column({ name: 'mime_type', type: 'varchar', length: 100, nullable: true })
  mimeType?: string;

  /** Texte brut extrait par le service OCR */
  @Column({ name: 'ocr_raw_text', type: 'text', nullable: true })
  ocr_raw_text!: string | null;

  /** Alias camelCase pour ocr_raw_text */
  get ocrRawText(): string | null {
    return this.ocr_raw_text;
  }
  set ocrRawText(value: string | null) {
    this.ocr_raw_text = value;
  }

  /** Statut d'avancement du traitement */
  @Column({
    type: 'enum',
    enum: JobStatut,
    default: JobStatut.EN_COURS,
  })
  statut!: JobStatut;

  /** Résultat structuré (catégories, plats) par le LLM ou le parser regex */
  @Column({ name: 'structured_data', type: 'jsonb', nullable: true })
  structured_data!: any | null;

  /** Coût IA estimé pour le traitement (en $ ou €) */
  @Column({
    name: 'cout_ia_estime',
    type: 'decimal',
    precision: 10,
    scale: 4,
    nullable: true,
  })
  cout_ia_estime!: number | null;

  /** Message d'erreur explicatif en cas d'échec du traitement */
  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string | null;

  /** Date de création du job */
  @CreateDateColumn({ name: 'created_at' })
  created_at!: Date;

  /** Alias camelCase pour created_at */
  get createdAt(): Date {
    return this.created_at;
  }

  /** Date de dernière mise à jour du job */
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at!: Date;

  /** Alias camelCase pour updated_at */
  get updatedAt(): Date {
    return this.updated_at;
  }
}

