import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { MenuStatut, MenuMetadata } from './interfaces/menu.interface';
import type { TraductionMultilingue } from './interfaces/menu.interface';
import { logger } from '../../common/utils/logger';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
  ) {}

  /**
   * Crée un menu en statut PENDING_OCR après upload de l'image source.
   */
  async createFromUpload(
    nom: TraductionMultilingue,
    imagePath: string,
    metadata: MenuMetadata,
  ): Promise<Menu> {
    const menu = this.menuRepository.create({
      nom,
      imagePath,
      statut: MenuStatut.PENDING_OCR,
      metadata,
    });

    const saved = await this.menuRepository.save(menu);
    logger.info('Menu créé en attente OCR', { menuId: saved.id });
    return saved;
  }

  async findById(id: string): Promise<Menu> {
    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['categories', 'categories.plats'],
    });

    if (!menu) {
      throw new NotFoundException(`Menu ${id} introuvable`);
    }

    return menu;
  }

  /** Met à jour le texte OCR extrait et passe le statut à OCR_COMPLETED. */
  async updateOcrResult(id: string, ocrText: string): Promise<Menu> {
    await this.menuRepository.update(id, {
      ocrText,
      statut: MenuStatut.OCR_COMPLETED,
    });

    logger.info('OCR terminé pour le menu', { menuId: id });
    return this.findById(id);
  }

  /** Marque le menu en erreur si l'OCR échoue. */
  async markAsError(id: string, reason: string): Promise<void> {
    await this.menuRepository.update(id, { statut: MenuStatut.ERREUR });
    logger.error('Échec du traitement du menu', { menuId: id, reason });
  }
}
