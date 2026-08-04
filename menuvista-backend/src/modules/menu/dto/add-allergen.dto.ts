import { IsString, IsNotEmpty, Length } from 'class-validator';

export class AddAllergenDto {
  @IsString()
  @IsNotEmpty({ message: "Le nom de l'allergène ne peut pas être vide" })
  @Length(2, 50, { message: "Le nom de l'allergène doit contenir entre 2 et 50 caractères" })
  name!: string;
}
