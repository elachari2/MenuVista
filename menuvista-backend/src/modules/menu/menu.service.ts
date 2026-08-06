import { Injectable, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Menu } from './entities/menu.entity';
import { Categorie } from './entities/categorie.entity';
import { Plat } from './entities/plat.entity';
import { MenuStatut, MenuMetadata } from './interfaces/menu.interface';
import type { TraductionMultilingue } from './interfaces/menu.interface';
import { StructurationResult } from '../structuration/interfaces/structuration.interface';
import { logger } from '../../common/utils/logger';
import { EnrichmentService } from '../enrichment/enrichment.service';
import {
  MenuEnrichmentDto,
  CategorieEnrichmentDto,
} from '../enrichment/schemas/enrichment.schema';
import { sanitizeMenuCategories } from '../../common/utils/sanitizer.util';
import { ImageGenerationService } from '../image-generation/image-generation.service';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(Categorie)
    private readonly categorieRepository: Repository<Categorie>,
    @InjectRepository(Plat)
    private readonly platRepository: Repository<Plat>,
    private readonly enrichmentService: EnrichmentService,
    private readonly dataSource: DataSource,
    @Optional() private readonly imageGenService?: ImageGenerationService,
  ) {}

  /**
   * Crée un menu en statut PENDING_OCR après upload de l'image source.
   */
  async createFromUpload(
    nom: TraductionMultilingue,
    imagePath: string,
    metadata: MenuMetadata,
    menuUploadJobId?: string,
  ): Promise<Menu> {
    const menu = this.menuRepository.create({
      nom,
      imagePath,
      statut: MenuStatut.PENDING_OCR,
      metadata,
      menuUploadJobId: menuUploadJobId ?? null,
    });

    const saved = await this.menuRepository.save(menu);
    logger.info('Menu créé en attente OCR', { menuId: saved.id, menuUploadJobId });
    return saved;
  }

  async findById(id: string): Promise<Menu> {
    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['categories', 'categories.plats'],
      order: {
        categories: {
          ordre: 'ASC',
        },
      },
    });

    if (!menu) {
      throw new NotFoundException(`Menu ${id} introuvable`);
    }

    return menu;
  }

  async findByJobId(menuUploadJobId: string): Promise<Menu | null> {
    return this.menuRepository.findOne({
      where: { menuUploadJobId },
      relations: ['categories', 'categories.plats'],
      order: {
        categories: {
          ordre: 'ASC',
        },
      },
    });
  }

  /**
   * Enregistre les catégories et plats structurés et enrichis par l'IA dans la base de données.
   * Supprime les anciennes catégories/plats au sein d'une transaction atomique (rollback automatique si échec).
   */
  async saveStructuredMenu(
    menuId: string,
    parsedData: StructurationResult,
    devise?: string,
    preEnrichedDto?: MenuEnrichmentDto,
  ): Promise<Menu> {
    const categoriesToProcess = parsedData.categories || [];
    if (
      categoriesToProcess.length === 0 &&
      (!preEnrichedDto || !preEnrichedDto.categories || preEnrichedDto.categories.length === 0)
    ) {
      throw new BadRequestException(
        'Aucun plat détecté dans le menu. Vérifiez la qualité de la photo.',
      );
    }

    const menu = await this.findById(menuId);

    let enrichedCategoriesDto: CategorieEnrichmentDto[];
    if (preEnrichedDto && Array.isArray(preEnrichedDto.categories) && preEnrichedDto.categories.length > 0) {
      logger.info('[MENU SERVICE] Utilisation directe du DTO 100% LLM sans interception dataset local.');
      enrichedCategoriesDto = preEnrichedDto.categories;
    } else {
      let enrichmentResult;
      try {
        enrichmentResult = await this.enrichmentService.enrichMenu(categoriesToProcess);
      } catch (err: any) {
        logger.warn(`L'enrichissement IA a échoué (${err.message}), fallback sur données de base.`);
        enrichmentResult = this.enrichmentService.getMockEnrichmentResult(categoriesToProcess);
      }
      enrichedCategoriesDto = enrichmentResult.data.categories;
    }

    // Assurer le nettoyage ultime et la défusion linguistique avant insertion en BD
    enrichedCategoriesDto = sanitizeMenuCategories(enrichedCategoriesDto);

    // Transaction atomique : suppression anciennes catégories et enregistrement des nouvelles
    await this.dataSource.transaction(async (transactionalEntityManager) => {
      if (devise) {
        menu.devise = devise;
      }

      await transactionalEntityManager.delete(Categorie, { menuId });

      const newCategories = enrichedCategoriesDto.map((cat: CategorieEnrichmentDto, index: number) => {
        const origCat = categoriesToProcess[index];

        const categorie = transactionalEntityManager.create(Categorie, {
          nom: cat.nom || { fr: origCat?.nom || 'Catégorie', ar: origCat?.nom || 'Catégorie', en: origCat?.nom || 'Category' },
          ordre: index,
          menuId: menu.id,
          plats: (cat.plats || []).map((plat: any, pIndex: number) => {
            const origPlat = origCat?.plats?.[pIndex];
            const finalPrix = plat.prix !== undefined ? plat.prix : (origPlat?.prix ?? null);

            return transactionalEntityManager.create(Plat, {
              nom: plat.nom || {
                fr: origPlat?.nom || 'Plat',
                ar: (origPlat as any)?.nom_ar || origPlat?.nom || 'Plat',
                en: origPlat?.nom || 'Dish',
              },
              description: plat.description,
              prix: finalPrix,
              allergenes: plat.allergenes || [],
              tags: plat.tags || [],
              incertitude: origPlat?.incertitude ?? (plat.prix_incertain ? 'prix_manquant' : null),
            });
          }),
        });
        return categorie;
      });

      menu.categories = newCategories;
      menu.statut = MenuStatut.ENRICHED;

      await transactionalEntityManager.save(Menu, menu);
    });

    logger.info('Menu structuré, enrichi et sauvegardé avec succès en transaction', {
      menuId,
      categoriesCount: enrichedCategoriesDto.length,
    });

    const savedMenu = await this.findById(menuId);

    // Trigger asynchronous image generation jobs for plats without an image_url (Sprint 4 - S4-01)
    if (this.imageGenService && savedMenu.categories) {
      try {
        for (const cat of savedMenu.categories) {
          if (cat.plats && cat.plats.length > 0) {
            const catNom = typeof cat.nom === 'object' && cat.nom ? cat.nom.fr : String(cat.nom || '');
            await this.imageGenService.enqueuePlatsWithoutImage(cat.plats, catNom);
          }
        }
      } catch (err: any) {
        logger.warn(`[BullMQ] Impossible d'enfiler les jobs d'image pour le menu ${menuId}: ${err?.message}`);
      }
    }

    return savedMenu;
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

  private systemAllergens: string[] = [
    'Gluten', 'Crustacés', 'Œufs', 'Poissons', 'Arachides', 'Soja',
    'Lait', 'Fruits à coque', 'Céleri', 'Moutarde', 'Graines de sésame',
    'Sulfites', 'Lupin', 'Mollusques',
  ];

  getSystemAllergens(): string[] {
    return [...this.systemAllergens];
  }

  addSystemAllergen(name: string): string[] {
    const cleanName = name.trim();
    if (cleanName && !this.systemAllergens.includes(cleanName)) {
      this.systemAllergens.push(cleanName);
      logger.info(`[ADMIN] Nouvel allergène système ajouté: ${cleanName}`);
    }
    return this.getSystemAllergens();
  }

  async updatePlatAllergens(platId: string, allergenes: string[]): Promise<Plat> {
    const plat = await this.platRepository.findOne({ where: { id: platId } });
    if (!plat) {
      throw new NotFoundException(`Plat ${platId} introuvable`);
    }

    plat.allergenes = allergenes;
    const saved = await this.platRepository.save(plat);
    logger.info(`[ADMIN] Allergènes du plat ${platId} mis à jour`, { platId, allergenes });
    return saved;
  }

  async updatePlat(
    platId: string,
    updateDto: { nom?: string; description?: string; prix?: number | null; tags?: string[]; allergenes?: string[] },
  ): Promise<Plat> {
    const plat = await this.platRepository.findOne({ where: { id: platId } });
    if (!plat) {
      throw new NotFoundException(`Plat ${platId} introuvable`);
    }

    if (updateDto.nom !== undefined) {
      const currentNom = typeof plat.nom === 'object' && plat.nom ? plat.nom : { fr: String(plat.nom || ''), ar: String(plat.nom || ''), en: String(plat.nom || '') };
      plat.nom = { ...currentNom, fr: updateDto.nom, en: updateDto.nom };
    }

    if (updateDto.description !== undefined) {
      const currentDesc = typeof plat.description === 'object' && plat.description ? plat.description : { fr: String(plat.description || ''), ar: String(plat.description || ''), en: String(plat.description || '') };
      plat.description = { ...currentDesc, fr: updateDto.description, en: updateDto.description };
    }

    if (updateDto.prix !== undefined) {
      plat.prix = updateDto.prix;
    }

    if (updateDto.tags !== undefined) {
      plat.tags = updateDto.tags;
    }

    if (updateDto.allergenes !== undefined) {
      plat.allergenes = updateDto.allergenes;
    }

    const saved = await this.platRepository.save(plat);
    logger.info(`Plat ${platId} mis à jour avec succès`, { platId, updateDto });
    return saved;
  }
}

