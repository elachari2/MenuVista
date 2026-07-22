import { IsOptional, IsString, MaxLength } from 'class-validator';

/** Métadonnées optionnelles envoyées avec l'upload du menu. */
export class UploadMenuDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  nom?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  restaurant?: string;
}
