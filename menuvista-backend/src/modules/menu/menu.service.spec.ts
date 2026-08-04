import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { MenuService } from './menu.service';
import { Menu } from './entities/menu.entity';
import { Categorie } from './entities/categorie.entity';
import { Plat } from './entities/plat.entity';
import { MenuStatut } from './interfaces/menu.interface';
import { StructurationResult } from '../structuration/interfaces/structuration.interface';
import { EnrichmentService } from '../enrichment/enrichment.service';
import { DataSource } from 'typeorm';

describe('MenuService', () => {
  let service: MenuService;
  let menuRepository: any;
  let categorieRepository: any;
  let platRepository: any;

  const mockMenuRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const mockCategorieRepository = {
    create: jest.fn((dto) => ({ id: 'cat-uuid', ...dto })),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  const mockPlatRepository = {
    create: jest.fn((dto) => ({ id: 'plat-uuid', ...dto })),
    findOne: jest.fn(),
    save: jest.fn(),
  };

  const mockTransactionalEntityManager = {
    create: jest.fn((Entity: any, dto: any) => ({ id: 'entity-uuid', ...dto })),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
    save: jest.fn().mockResolvedValue({ id: 'menu-123', statut: MenuStatut.ENRICHED }),
  };

  const mockDataSource = {
    transaction: jest.fn().mockImplementation(async (cb: (em: any) => Promise<any>) => {
      return cb(mockTransactionalEntityManager);
    }),
  };

  const mockEnrichmentService = {
    enrichMenu: jest.fn().mockResolvedValue({
      data: {
        categories: [
          {
            nom: { fr: 'Entrées', ar: 'المقبلات', en: 'Starters' },
            plats: [
              {
                nom: { fr: 'Salade César', ar: 'سلطة قيصر', en: 'Caesar Salad' },
                description: { fr: 'Salade fraîche', ar: 'سلطة طازجة', en: 'Fresh salad' },
                allergenes: ['Lait', 'Gluten'],
                tags: ['Plat Froid'],
              },
            ],
          },
        ],
      },
      cout_ia_estime: 0.0002,
      tokens_input: 500,
      tokens_output: 300,
      retryCount: 0,
    }),
    getMockEnrichmentResult: jest.fn().mockReturnValue({
      data: { categories: [] },
      cout_ia_estime: 0.0001,
      tokens_input: 100,
      tokens_output: 100,
      retryCount: 0,
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MenuService,
        {
          provide: getRepositoryToken(Menu),
          useValue: mockMenuRepository,
        },
        {
          provide: getRepositoryToken(Categorie),
          useValue: mockCategorieRepository,
        },
        {
          provide: getRepositoryToken(Plat),
          useValue: mockPlatRepository,
        },
        {
          provide: EnrichmentService,
          useValue: mockEnrichmentService,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<MenuService>(MenuService);
    menuRepository = module.get(getRepositoryToken(Menu));
    categorieRepository = module.get(getRepositoryToken(Categorie));
    platRepository = module.get(getRepositoryToken(Plat));
  });

  it('devrait être défini', () => {
    expect(service).toBeDefined();
  });

  describe('findById', () => {
    it('devrait retourner un menu avec ses catégories et plats', async () => {
      const mockMenu = {
        id: 'menu-123',
        nom: { fr: 'Menu Resto' },
        statut: MenuStatut.STRUCTURED,
        categories: [],
      };
      mockMenuRepository.findOne.mockResolvedValue(mockMenu);

      const result = await service.findById('menu-123');
      expect(result).toEqual(mockMenu);
    });

    it("devrait lever une NotFoundException si le menu n'existe pas", async () => {
      mockMenuRepository.findOne.mockResolvedValue(null);
      await expect(service.findById('unknown-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('saveStructuredMenu', () => {
    it('devrait exécuter une transaction atomique pour supprimer les anciennes catégories et enregistrer le nouveau menu structuré', async () => {
      const mockMenu = {
        id: 'menu-123',
        nom: { fr: 'Menu Resto' },
        statut: MenuStatut.PENDING_OCR,
        categories: [],
        devise: 'DH',
      };

      const parsedData: StructurationResult = {
        categories: [
          {
            nom: 'Entrées',
            plats: [{ nom: 'Salade César', prix: 45.0 }],
          },
        ],
        stats: {
          totalLignes: 2,
          totalCategories: 1,
          totalPlats: 1,
          platsAvecPrix: 1,
          platsSansPrix: 0,
          lignesIgnorees: 0,
          lignesBruitees: 0,
        },
      };

      mockMenuRepository.findOne.mockResolvedValue(mockMenu);
      mockMenuRepository.save.mockResolvedValue({
        ...mockMenu,
        statut: MenuStatut.ENRICHED,
      });

      const result = await service.saveStructuredMenu('menu-123', parsedData);

      // La transaction atomique devrait être invoquée
      expect(mockDataSource.transaction).toHaveBeenCalled();
      // La suppression des catégories doit être incluse dans la transaction
      expect(mockTransactionalEntityManager.delete).toHaveBeenCalledWith(
        Categorie,
        { menuId: 'menu-123' },
      );
      // Les entités Categorie doivent être créées via le manager transactionnel
      expect(mockTransactionalEntityManager.create).toHaveBeenCalled();
      // Le menu doit être sauvegardé via le manager transactionnel
      expect(mockTransactionalEntityManager.save).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('devrait lever BadRequestException si aucune catégorie détectée', async () => {
      const emptyParsedData: StructurationResult = {
        categories: [],
        stats: {
          totalLignes: 0,
          totalCategories: 0,
          totalPlats: 0,
          platsAvecPrix: 0,
          platsSansPrix: 0,
          lignesIgnorees: 0,
          lignesBruitees: 0,
        },
      };

      await expect(
        service.saveStructuredMenu('menu-123', emptyParsedData),
      ).rejects.toThrow('Aucun plat détecté dans le menu');
    });
  });

  describe('updatePlatAllergens', () => {
    it('devrait mettre à jour les allergènes d\'un plat', async () => {
      const mockPlat = { id: 'plat-123', allergenes: [] };
      mockPlatRepository.findOne.mockResolvedValue(mockPlat);
      mockPlatRepository.save.mockResolvedValue({ ...mockPlat, allergenes: ['Gluten', 'Lait'] });

      const result = await service.updatePlatAllergens('plat-123', ['Gluten', 'Lait']);
      expect(result.allergenes).toEqual(['Gluten', 'Lait']);
    });

    it("devrait lever NotFoundException si le plat n'existe pas", async () => {
      mockPlatRepository.findOne.mockResolvedValue(null);
      await expect(service.updatePlatAllergens('unknown-id', [])).rejects.toThrow(NotFoundException);
    });
  });
});
