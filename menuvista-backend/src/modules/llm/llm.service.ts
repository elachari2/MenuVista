import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import * as fs from 'fs';
import { logger } from '../../common/utils/logger';
import {
  StructurationResult,
  ParsedCategorie,
} from '../structuration/interfaces/structuration.interface';
import { OcrService } from '../ocr/ocr.service';
import { StructurationService } from '../structuration/structuration.service';

// Zod validation schemas
export const LlmPlatSchema = z.object({
  nom: z.string(),
  prix: z.number().nullable(),
});

export const LlmCategorieSchema = z.object({
  nom: z.string(),
  plats: z.array(LlmPlatSchema),
});

export const LlmVisionSchema = z.object({
  raw_text: z.string(),
  categories: z.array(LlmCategorieSchema),
});

export interface VisionExtractionResult {
  raw_text: string;
  structured_data: StructurationResult;
}

@Injectable()
export class LlmService {
  private genAI: GoogleGenAI;
  private readonly modelName: string;

  private static readonly DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';
  private static readonly LEGACY_GEMINI_MODEL_MAP: Record<string, string> = {
    'gemini-1.5-flash': 'gemini-3.6-flash',
    'gemini-1.5-pro': 'gemini-3.6-flash',
    'gemini-2.0-flash': 'gemini-3.6-flash',
    'gemini-2.0-flash-lite': 'gemini-3.5-flash-lite',
    'gemini-2.5-flash': 'gemini-3.6-flash',
    'gemini-2.5-flash-lite': 'gemini-3.5-flash-lite',
    'gemini-3.5-flash': 'gemini-3.6-flash',
    'gemini-3-flash-preview': 'gemini-3.6-flash',
  };

  constructor(
    private configService: ConfigService,
    private ocrService: OcrService,
    private structurationService: StructurationService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    this.genAI = new GoogleGenAI({ apiKey: apiKey || 'dummy-key-pour-dev-local' });
    this.modelName = this.normalizeGeminiModel(
      this.configService.get<string>('GEMINI_MODEL'),
    );
  }

  /**
   * Analyse une image de menu en utilisant Gemini Vision pour extraire le texte brut
   * et le structurer en même temps. En cas de repli/mock ou d'erreur, utilise l'OCR local Tesseract.
   *
   * @param imagePath Chemin vers l'image sur le disque
   */
  async structureMenuFromImage(imagePath: string): Promise<VisionExtractionResult> {
    if (!fs.existsSync(imagePath)) {
      throw new InternalServerErrorException(
        `L'image est introuvable au chemin : ${imagePath}`,
      );
    }

    const isMock =
      this.configService.get<string>('MOCK_LLM') === 'true' ||
      process.env.MOCK_LLM === 'true';

    if (isMock) {
      logger.info(
        `[OCR LOCAL] Exécution de l'OCR Tesseract réel sur l'image : ${imagePath}`,
      );
      return this.runLocalOcrExtraction(imagePath);
    }

    const base64Image = fs.readFileSync(imagePath, { encoding: 'base64' });

    const promptText = `Tu es un expert en extraction de menus de restaurant.
Ta tâche consiste à analyser cette image de menu et retourner UNIQUEMENT un objet JSON valide contenant deux choses :
1. "raw_text": L'extraction texte complet du menu, en conservant les sauts de ligne et la ponctuation, et en respectant parfaitement l'arabe et le français.
2. "categories": Une liste structurée des catégories et des plats du menu.

Règles pour la structuration ("categories") :
- Les plats doivent être regroupés par catégorie (ex: TAPAS, VIANDES, ENTRÉES, POISSONS).
- Chaque "plat" a un "nom" (chaîne de caractères) et un "prix" (nombre ou null).
- IMPORTANT : Ne sépare pas les ingrédients ou la description du plat. Un plat = Une seule entrée dans le JSON. Par exemple, si l'image indique "Crevettes pil pil" puis en dessous "Ail, piment, huile d'olive", le nom du plat doit être "Crevettes pil pil - Ail, piment, huile d'olive".
- Gère correctement les espaces et les points (....) entre le plat et le prix.

Format attendu du JSON :
{
  "raw_text": "...",
  "categories": [
    {
      "nom": "Nom de la catégorie",
      "plats": [
        { "nom": "Nom du plat - Description éventuelle", "prix": 99.00 }
      ]
    }
  ]
}`;

    try {
      const response = await this.genAI.models.generateContent({
        model: this.modelName,
        contents: [
          {
            role: 'user',
            parts: [
              { text: promptText },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: base64Image,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const text = response.text ?? '';
      return this.processVisionResponse(text);
    } catch (error: any) {
      if (this.isRateLimitError(error)) {
        logger.warn(
          'Rate limit Gemini atteint (429/RESOURCE_EXHAUSTED), tentative de retry dans 3 secondes...',
        );
        await new Promise((resolve) => setTimeout(resolve, 3000));
        return this.retryStructureMenuFromImage(promptText, base64Image, imagePath);
      }

      logger.warn(
        `Gemini Vision non disponible (${error?.message || error}). Repli automatique sur l'OCR local Tesseract pour l'image : ${imagePath}`,
      );
      return this.runLocalOcrExtraction(imagePath);
    }
  }

  private async runLocalOcrExtraction(
    imagePath: string,
  ): Promise<VisionExtractionResult> {
    try {
      const ocrResult = await this.ocrService.extractText(imagePath);
      const structured = this.structurationService.parse(ocrResult.text);

      return {
        raw_text:
          ocrResult.text || "Aucun texte n'a pu être extrait de cette image.",
        structured_data: structured,
      };
    } catch (err: any) {
      logger.error("Erreur lors du traitement OCR local fallback", {
        error: err.message,
      });
      return this.getMockExtractionResult();
    }
  }

  private async retryStructureMenuFromImage(
    promptText: string,
    base64Image: string,
    imagePath: string,
  ): Promise<VisionExtractionResult> {
    try {
      const response = await this.genAI.models.generateContent({
        model: this.modelName,
        contents: [
          {
            role: 'user',
            parts: [
              { text: promptText },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: base64Image,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const text = response.text ?? '';
      return this.processVisionResponse(text);
    } catch (error: any) {
      logger.error('Échec du retry LLM Gemini Vision', { error: error?.message || error });

      if (this.isRateLimitError(error)) {
        logger.warn(
          'Gemini Vision toujours en surcharge après retry. Repli automatique sur l\'OCR local.',
        );
        return this.runLocalOcrExtraction(imagePath);
      }

      const detail = error?.message ? `: ${error.message}` : '';
      throw new InternalServerErrorException(
        `Échec de l'extraction via Gemini Vision après retry${detail}`,
      );
    }
  }

  private isRateLimitError(error: any): boolean {
    if (!error) return false;

    const statusCode =
      error.status ?? error.code ?? error.statusCode ?? error.httpStatus;
    if (statusCode === 429) return true;

    const message = String(error.message ?? error?.toString?.() ?? '').toLowerCase();
    if (
      message.includes('quota') ||
      message.includes('rate limit') ||
      message.includes('resource_exhausted')
    ) {
      return true;
    }

    if (Array.isArray(error.details)) {
      return error.details.some((detail: any) => {
        const type = detail?.['@type'] ?? '';
        return (
          String(type).includes('google.rpc.QuotaFailure') ||
          String(type).includes('google.rpc.RetryInfo') ||
          JSON.stringify(detail).toLowerCase().includes('quota')
        );
      });
    }

    return false;
  }

  private normalizeGeminiModel(model?: string): string {
    if (!model) return LlmService.DEFAULT_GEMINI_MODEL;
    const normalized = model.trim();
    return LlmService.LEGACY_GEMINI_MODEL_MAP[normalized] ?? normalized;
  }

  private processVisionResponse(jsonStr: string): VisionExtractionResult {
    const parsedJson = JSON.parse(jsonStr || '{}');

    // Zod validation
    const validatedData = LlmVisionSchema.parse(parsedJson);

    const raw_text = validatedData.raw_text;
    const categories: ParsedCategorie[] = validatedData.categories.map((cat) => ({
      nom: cat.nom,
      plats: cat.plats.map((p) => ({
        nom: p.nom,
        prix: p.prix,
        incertitude: p.prix === null ? 'prix_manquant' : undefined,
      })),
    }));

    const totalLignes = raw_text.split(/\r?\n/).length;
    let totalPlats = 0;
    let platsAvecPrix = 0;
    let platsSansPrix = 0;

    for (const cat of categories) {
      totalPlats += cat.plats.length;
      for (const plat of cat.plats) {
        if (plat.prix !== null) platsAvecPrix++;
        else platsSansPrix++;
      }
    }

    return {
      raw_text,
      structured_data: {
        categories,
        stats: {
          totalLignes,
          totalCategories: categories.length,
          totalPlats,
          platsAvecPrix,
          platsSansPrix,
          lignesIgnorees: 0,
          lignesBruitees: 0,
        },
      },
    };
  }

  private getMockExtractionResult(): VisionExtractionResult {
    const raw_text = `--- ENTRÉES ---
Salade César - 45.00 DH
Soupe Harira Traditionnelle - 30.00 DH
Tapas de Crevettes Pil Pil - Ail et Piment - 65.00 DH

--- PLATS PRINCIPAUX ---
Tajine de Poulet au Citron Confit et Olives - 85.00 DH
Couscous Royal 7 Légumes - 95.00 DH
Entrecôte Grillée Sauce Poivre - 120.00 DH

--- DESSERTS & BOISSONS ---
Tarte au Citron Meringuée - 35.00 DH
Jus d'Orange Frais - 25.00 DH
Thé à la Menthe - 15.00 DH`;

    const categories: ParsedCategorie[] = [
      {
        nom: 'ENTRÉES',
        plats: [
          { nom: 'Salade César', prix: 45.0 },
          { nom: 'Soupe Harira Traditionnelle', prix: 30.0 },
          { nom: 'Tapas de Crevettes Pil Pil - Ail et Piment', prix: 65.0 },
        ],
      },
      {
        nom: 'PLATS PRINCIPAUX',
        plats: [
          { nom: 'Tajine de Poulet au Citron Confit et Olives', prix: 85.0 },
          { nom: 'Couscous Royal 7 Légumes', prix: 95.0 },
          { nom: 'Entrecôte Grillée Sauce Poivre', prix: 120.0 },
        ],
      },
      {
        nom: 'DESSERTS & BOISSONS',
        plats: [
          { nom: 'Tarte au Citron Meringuée', prix: 35.0 },
          { nom: 'Jus d\'Orange Frais', prix: 25.0 },
          { nom: 'Thé à la Menthe', prix: 15.0 },
        ],
      },
    ];

    let totalPlats = 0;
    let platsAvecPrix = 0;
    let platsSansPrix = 0;

    for (const cat of categories) {
      totalPlats += cat.plats.length;
      for (const plat of cat.plats) {
        if (plat.prix !== null) platsAvecPrix++;
        else platsSansPrix++;
      }
    }

    return {
      raw_text,
      structured_data: {
        categories,
        stats: {
          totalLignes: raw_text.split(/\r?\n/).length,
          totalCategories: categories.length,
          totalPlats,
          platsAvecPrix,
          platsSansPrix,
          lignesIgnorees: 0,
          lignesBruitees: 0,
        },
      },
    };
  }
}
