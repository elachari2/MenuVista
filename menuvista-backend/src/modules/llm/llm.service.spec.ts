import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { LlmService } from './llm.service';
import * as fs from 'fs';

// Mock the new @google/genai SDK
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: jest.fn(),
    },
  })),
}));
jest.mock('fs');

import { GoogleGenAI } from '@google/genai';

import { OcrService } from '../ocr/ocr.service';
import { StructurationService } from '../structuration/structuration.service';

describe('LlmService', () => {
  let service: LlmService;
  let mockGenerateContent: jest.Mock;

  beforeEach(async () => {
    mockGenerateContent = jest.fn();
    (GoogleGenAI as jest.Mock).mockImplementation(() => ({
      models: {
        generateContent: mockGenerateContent,
      },
    }));

    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue('base64data');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LlmService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'GEMINI_API_KEY') return 'test-key';
              if (key === 'GEMINI_MODEL') return 'gemini-1.5-flash';
              return null;
            }),
          },
        },
        {
          provide: OcrService,
          useValue: {
            extractText: jest.fn().mockResolvedValue({ text: 'OCR Text', confidence: 90 }),
          },
        },
        {
          provide: StructurationService,
          useValue: {
            parse: jest.fn().mockReturnValue({ categories: [], stats: {} }),
          },
        },
      ],
    }).compile();

    service = module.get<LlmService>(LlmService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('devrait être défini', () => {
    expect(service).toBeDefined();
  });

  it('devrait extraire et structurer correctement une image via Gemini Vision', async () => {
    const imagePath = 'dummy.jpg';

    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify({
        raw_text: 'Entrées\nSalade 10',
        categories: [
          {
            nom: 'Entrées',
            plats: [{ nom: 'Salade', prix: 10 }],
          },
        ],
      }),
    });

    const result = await service.structureMenuFromImage(imagePath);

    expect(result.raw_text).toBe('Entrées\nSalade 10');
    expect(result.structured_data.categories).toHaveLength(1);
    expect(result.structured_data.categories[0].nom).toBe('Entrées');
    expect(result.structured_data.categories[0].plats[0]).toEqual({
      nom: 'Salade',
      nom_ar: null,
      prix: 10,
      devise: 'MAD',
      incertitude: undefined,
    });
    expect(result.structured_data.stats.totalCategories).toBe(1);
    expect(result.structured_data.stats.totalPlats).toBe(1);
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('devrait faire un retry sur erreur 429 avec Gemini', async () => {
    const imagePath = 'dummy.jpg';

    mockGenerateContent
      .mockRejectedValueOnce({ status: 429 })
      .mockResolvedValueOnce({
        text: JSON.stringify({
          raw_text: 'Entrées\nSalade 10',
          categories: [
            {
              nom: 'Entrées',
              plats: [{ nom: 'Salade', prix: 10 }],
            },
          ],
        }),
      });

    const result = await service.structureMenuFromImage(imagePath);

    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    expect(result.structured_data.categories).toHaveLength(1);
  });

  it('devrait retourner une réponse factice en mode MOCK_LLM sans appeler Tesseract', async () => {
    const imagePath = 'dummy.jpg';

    // Mock ConfigService pour renvoyer MOCK_LLM = 'true'
    const configService = (service as any).configService;
    jest.spyOn(configService, 'get').mockImplementation((key: string) => {
      if (key === 'MOCK_LLM') return 'true';
      return null;
    });

    const result = await service.structureMenuFromImage(imagePath);

    expect(mockGenerateContent).not.toHaveBeenCalled();
    expect(result.structured_data.categories.length).toBeGreaterThan(0);
    expect(result.devise).toBe('MAD');
  });
});
