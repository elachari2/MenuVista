import { IsArray, IsString } from 'class-validator';

export class UpdatePlatAllergensDto {
  @IsArray({ message: 'Les allergènes doivent être transmis sous forme de tableau' })
  @IsString({ each: true, message: 'Chaque allergène doit être une chaîne de caractères' })
  allergenes!: string[];
}
