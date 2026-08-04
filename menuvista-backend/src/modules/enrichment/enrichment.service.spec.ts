import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EnrichmentService } from './enrichment.service';
import { ParsedCategorie } from '../structuration/interfaces/structuration.interface';

describe('EnrichmentService', () => {
  let service: EnrichmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnrichmentService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'MOCK_LLM') return 'true';
              if (key === 'GEMINI_API_KEY') return 'test-key';
              if (key === 'GEMINI_MODEL') return 'gemini-3.6-flash';
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<EnrichmentService>(EnrichmentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return mock enrichment result with 3 languages, allergens, tags and cost estimation', async () => {
    const mockCategories: ParsedCategorie[] = [
      {
        nom: 'ENTRÉES',
        plats: [
          { nom: 'Salade César', prix: 45 },
          { nom: 'Soupe Harira', prix: 30 },
        ],
      },
      {
        nom: 'PLATS PRINCIPAUX',
        plats: [
          { nom: 'Tajine de Poulet', prix: 85 },
        ],
      },
    ];

    const result = await service.enrichMenu(mockCategories);

    expect(result).toBeDefined();
    expect(result.data).toBeDefined();
    expect(result.data.categories.length).toBe(2);

    // Vérification traductions trilingues & RTL
    const starterCat = result.data.categories[0];
    expect(starterCat.nom.fr).toBe('ENTRÉES');
    expect(starterCat.nom.ar).toBe('المقبلات');
    expect(starterCat.nom.en).toBe('Starters');

    // Vérification plat et allergènes/tags
    const platCesars = starterCat.plats[0];
    expect(platCesars.nom.fr).toBe('Salade César');
    expect(platCesars.description.fr).toBeDefined();
    expect(platCesars.allergenes).toBeDefined();
    expect(platCesars.tags).toBeDefined();

    // Vérification suivi de coût
    expect(result.cout_ia_estime).toBeGreaterThan(0);
    expect(result.tokens_input).toBeGreaterThan(0);
    expect(result.tokens_output).toBeGreaterThan(0);
  });
});
