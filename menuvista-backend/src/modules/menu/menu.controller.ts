import { Controller, Get, Post, Patch, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import { MenuService } from './menu.service';
import { AddAllergenDto } from './dto/add-allergen.dto';
import { UpdatePlatAllergensDto } from './dto/update-plat-allergens.dto';
import { UpdatePlatDto } from './dto/update-plat.dto';

@Controller('menus')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  /** Récupère la liste des allergènes système disponibles. */
  @Get('allergens')
  getSystemAllergens() {
    return {
      allergenes: this.menuService.getSystemAllergens(),
    };
  }

  /** Permet à l'admin d'ajouter un nouvel allergène au système. */
  @Post('allergens')
  addSystemAllergen(@Body() dto: AddAllergenDto) {
    const allergenes = this.menuService.addSystemAllergen(dto.name);
    return {
      message: 'Allergène ajouté avec succès',
      allergenes,
    };
  }

  /** Permet de mettre à jour les détails d'un plat (nom, description, prix, tags, allergènes). */
  @Patch('plats/:platId')
  async updatePlat(
    @Param('platId', ParseUUIDPipe) platId: string,
    @Body() dto: UpdatePlatDto,
  ) {
    const updatedPlat = await this.menuService.updatePlat(platId, dto);
    return {
      message: 'Plat mis à jour avec succès',
      plat: updatedPlat,
    };
  }

  /** Permet à l'admin d'affecter/modifier les allergènes d'un plat spécifique. */
  @Patch('plats/:platId/allergens')
  async updatePlatAllergens(
    @Param('platId', ParseUUIDPipe) platId: string,
    @Body() dto: UpdatePlatAllergensDto,
  ) {
    const updatedPlat = await this.menuService.updatePlatAllergens(
      platId,
      dto.allergenes,
    );
    return {
      message: 'Allergènes du plat mis à jour avec succès',
      platId: updatedPlat.id,
      allergenes: updatedPlat.allergenes,
    };
  }

  /** Permet de vérifier le statut OCR d'un menu après upload. */
  @Get(':id')
  async getMenu(@Param('id', ParseUUIDPipe) id: string) {
    const menu = await this.menuService.findById(id);
    return {
      id: menu.id,
      nom: menu.nom,
      statut: menu.statut,
      imagePath: menu.imagePath,
      ocrText: menu.ocrText,
      createdAt: menu.createdAt,
      updatedAt: menu.updatedAt,
    };
  }

  /**
   * S2-04 & Sprint 3: GET /api/v1/menus/:id/preview
   * Retourne le menu complet enrichi avec ses catégories, descriptions, allergènes et tags trilingues.
   */
  @Get(':id/preview')
  async getMenuPreview(@Param('id', ParseUUIDPipe) id: string) {
    const menu = await this.menuService.findById(id);

    const formatText = (textObj: any): string => {
      if (!textObj) return '';
      if (typeof textObj === 'string') return textObj;
      return textObj.fr || textObj.ar || textObj.en || '';
    };

    return {
      id: menu.id,
      nom: formatText(menu.nom),
      nom_multilingue: menu.nom,
      devise: (menu as any).devise || 'DH',
      statut: menu.statut,
      imagePath: menu.imagePath || null,
      categories: (menu.categories || []).map((cat) => ({
        id: cat.id,
        nom: formatText(cat.nom),
        nom_multilingue: cat.nom,
        ordre: cat.ordre,
        plats: (cat.plats || []).map((plat) => ({
          id: plat.id,
          nom: formatText(plat.nom),
          nom_multilingue: plat.nom,
          description: formatText(plat.description),
          description_multilingue: plat.description,
          prix: plat.prix !== null && plat.prix !== undefined ? Number(plat.prix) : null,
          allergenes: plat.allergenes || [],
          tags: plat.tags || [],
        })),
      })),
    };
  }
}
