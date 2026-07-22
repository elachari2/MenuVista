import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { MenuService } from './menu.service';

@Controller('menus')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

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
}
