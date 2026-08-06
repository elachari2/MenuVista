import { Injectable, InternalServerErrorException, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import * as fs from 'fs';
import { extname } from 'path';
import { logger } from '../../common/utils/logger';
import {
  StructurationResult,
  ParsedCategorie,
} from '../structuration/interfaces/structuration.interface';
import { OcrService } from '../ocr/ocr.service';
import { StructurationService } from '../structuration/structuration.service';
import { BUILD_UNIFIED_VISION_PROMPT } from '../enrichment/prompts/unified-structuration.prompt';
import {
  UnifiedMenuExtractionSchema,
  MenuEnrichmentDto,
} from '../enrichment/schemas/enrichment.schema';
import { sanitizeMenuCategories } from '../../common/utils/sanitizer.util';

// Zod validation schemas
export const LlmPlatSchema = z.object({
  nom: z.string().transform((v) => {
    const cleaned = v.trim();
    return cleaned.length > 0 ? cleaned : 'Plat à vérifier';
  }),
  nom_ar: z.string().optional().nullable().transform((v) => (v ? v.trim() : null)),
  prix: z.union([z.number(), z.string()]).nullable().transform((v) => {
    if (v === null || v === undefined) return null;
    if (typeof v === 'number') return v;
    // handle "14/27" format → take first value
    const match = String(v).match(/(\d+[.,]?\d*)/);
    if (match) return parseFloat(match[1].replace(',', '.'));
    return null;
  }),
});

export const LlmCategorieSchema = z.object({
  nom: z.string(),
  plats: z.array(LlmPlatSchema),
});

export const LlmVisionSchema = z.object({
  raw_text: z.string(),
  devise: z.string().optional().default('DH'),
  categories: z.array(LlmCategorieSchema),
});

export interface VisionExtractionResult {
  raw_text: string;
  devise: string;
  structured_data: StructurationResult;
  enriched_dto?: MenuEnrichmentDto;
}

@Injectable()
export class LlmService {
  private genAI: GoogleGenAI;
  private readonly modelName: string;

  private static readonly DEFAULT_GEMINI_MODEL = 'gemini-flash-latest';
  private static readonly LEGACY_GEMINI_MODEL_MAP: Record<string, string> = {
    'gemini-1.5-flash': 'gemini-flash-latest',
    'gemini-1.5-pro': 'gemini-flash-latest',
    'gemini-2.0-flash': 'gemini-flash-latest',
    'gemini-2.0-flash-lite': 'gemini-flash-latest',
    'gemini-2.5-flash': 'gemini-flash-latest',
    'gemini-3.6-flash': 'gemini-flash-latest',
  };

  constructor(
    private configService: ConfigService,
    private structurationService: StructurationService,
    @Optional() private ocrService?: OcrService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    this.genAI = new GoogleGenAI({ apiKey: apiKey || 'dummy-key-pour-dev-local' });
    this.modelName = this.normalizeGeminiModel(
      this.configService.get<string>('GEMINI_MODEL'),
    );
  }

  /**
   * Analyse une image de menu en utilisant directement le LLM Vision (Gemini / OpenAI) pour extraire le texte
   * et le structurer en une seule étape.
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
        `[LLM DIRECT] Mode mock activé. Génération de la structuration factice directe LLM pour l'image : ${imagePath}`,
      );
      return this.getMockVisionResponse(imagePath);
    }

    const base64Image = fs.readFileSync(imagePath, { encoding: 'base64' });
    const mimeType = this.detectMimeType(imagePath);

    const promptText = BUILD_UNIFIED_VISION_PROMPT();

    const provider =
      this.configService.get<string>('LLM_PROVIDER')?.toLowerCase() || 'gemini';
    const openaiApiKey = this.configService.get<string>('OPENAI_API_KEY');

    if (provider === 'openai' && openaiApiKey) {
      try {
        logger.info('[LLM OPENAI] Utilisation de GPT-4o-mini pour la structuration vision');
        return await this.callOpenAiVision(
          promptText,
          base64Image,
          mimeType,
          openaiApiKey,
          imagePath,
        );
      } catch (err: any) {
        logger.warn(
          `[LLM OPENAI] Échec de l'appel OpenAI vision (${err.message}). Repli sur Gemini Vision.`,
        );
      }
    }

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
                  mimeType,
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
        try {
          return await this.retryStructureMenuFromImage(
            promptText,
            base64Image,
            imagePath,
            mimeType,
          );
        } catch (retryErr: any) {
          return this.handleVisionFallback(imagePath, retryErr?.message || String(retryErr));
        }
      }

      logger.warn(
        `Gemini Vision non disponible (${error?.message || error}) pour l'image : ${imagePath}. Activation du repli automatique.`,
      );
      return this.handleVisionFallback(imagePath, error?.message || String(error));
    }
  }

  private async callOpenAiVision(
    promptText: string,
    base64Image: string,
    mimeType: string,
    apiKey: string,
    imagePath: string,
  ): Promise<VisionExtractionResult> {
    const payload = {
      model: this.configService.get<string>('OPENAI_MODEL') || 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: promptText },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      temperature: 0.1,
    };

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const status = response.status;
        if (status === 429) {
          logger.warn(
            'Rate limit OpenAI (429) atteint, tentative de retry dans 3 secondes...',
          );
          await new Promise((resolve) => setTimeout(resolve, 3000));
          return this.callOpenAiVision(
            promptText,
            base64Image,
            mimeType,
            apiKey,
            imagePath,
          );
        }
        throw new Error(`OpenAI API HTTP ${status}: ${JSON.stringify(errData)}`);
      }

      const data: any = await response.json();
      const content = data?.choices?.[0]?.message?.content ?? '{}';
      return this.processVisionResponse(content);
    } catch (error: any) {
      logger.warn(
        `OpenAI Vision non disponible (${error?.message || error}). Repli sur Gemini Vision.`,
      );
      throw error;
    }
  }

  private getMockVisionResponse(imagePath: string): VisionExtractionResult {
    const mockCategories: ParsedCategorie[] = [
      {
        nom: 'Entrées',
        plats: [
          { nom: 'Salade Marocaine', prix: 35, devise: 'MAD' },
          { nom: 'Soupe Harira', prix: 25, devise: 'MAD' },
        ],
      },
      {
        nom: 'Plats Principaux',
        plats: [
          { nom: 'Tajine de Poulet aux Citrons Confits', prix: 85, devise: 'MAD' },
          { nom: 'Couscous Royal 7 Légumes', prix: 95, devise: 'MAD' },
        ],
      },
    ];

    const rawText = mockCategories
      .map((c) => `${c.nom}\n` + c.plats.map((p) => `${p.nom} ${p.prix} MAD`).join('\n'))
      .join('\n\n');

    const totalPlats = mockCategories.reduce((acc, c) => acc + c.plats.length, 0);

    return {
      raw_text: rawText,
      devise: 'MAD',
      structured_data: {
        categories: mockCategories,
        stats: {
          totalLignes: rawText.split('\n').length,
          totalCategories: mockCategories.length,
          totalPlats,
          platsAvecPrix: totalPlats,
          platsSansPrix: 0,
          lignesIgnorees: 0,
          lignesBruitees: 0,
        },
      },
      enriched_dto: {
        categories: mockCategories.map((c) => ({
          nom: { fr: c.nom, ar: c.nom, en: c.nom },
          plats: c.plats.map((p) => ({
            nom: { fr: p.nom, ar: p.nom, en: p.nom },
            description: { fr: `Délicieux ${p.nom}`, ar: p.nom, en: `Delicious ${p.nom}` },
            prix: p.prix ?? 0,
            prix_incertain: false,
            allergenes: [] as string[],
            tags: [] as string[],
          })),
        })),
      },
    };
  }

  private async retryStructureMenuFromImage(
    promptText: string,
    base64Image: string,
    imagePath: string,
    mimeType: string,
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
                  mimeType,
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
      logger.warn(
        `[LLM VISION] Échec du retry LLM Vision (${error?.message || error}). Activation du repli automatique.`,
      );
      return this.handleVisionFallback(imagePath, error?.message || String(error));
    }
  }

  /**
   * Repli automatique et résilient sur Tesseract OCR local / Structuration regex / Mock
   * lorsque les API LLM externes échouent (fetch failed, absence de réseau, clé API invalide, 429, etc.).
   */
  private async handleVisionFallback(
    imagePath: string,
    reason: string,
  ): Promise<VisionExtractionResult> {
    logger.warn(
      `[LLM VISION FALLBACK] Déclenchement du secours suite à : ${reason}. Traitement par OCR local / Structuration de secours.`,
    );

    if (this.ocrService) {
      try {
        const ocrResult = await this.ocrService.extractText(imagePath);
        if (ocrResult && ocrResult.text && ocrResult.text.trim().length > 0) {
          const structData = this.structurationService.parse(ocrResult.text);
          const devise = this.structurationService.detectDevise(ocrResult.text);
          if (structData.categories && structData.categories.length > 0) {
            logger.info(
              `[LLM VISION FALLBACK] Extraction OCR Tesseract et structuration réussies (${structData.categories.length} catégories, ${structData.stats.totalPlats} plats).`,
            );
            return {
              raw_text: ocrResult.text,
              devise,
              structured_data: structData,
              enriched_dto: {
                categories: structData.categories.map((c) => ({
                  nom: { fr: c.nom, ar: c.nom, en: c.nom },
                  plats: c.plats.map((p) => ({
                    nom: { fr: p.nom, ar: p.nom, en: p.nom },
                    description: {
                      fr: `Délicieux ${p.nom}`,
                      ar: p.nom,
                      en: `Delicious ${p.nom}`,
                    },
                    prix: p.prix ?? 0,
                    prix_incertain: p.prix === null,
                    allergenes: [],
                    tags: [],
                  })),
                })),
              },
            };
          }
        }
      } catch (ocrErr: any) {
        logger.warn(
          `[LLM VISION FALLBACK] Tentative OCR Tesseract échouée (${ocrErr?.message || ocrErr}). Passage au mode factice (Mock).`,
        );
      }
    }

    return this.getMockVisionResponse(imagePath);
  }

  private detectMimeType(imagePath: string): string {
    const ext = extname(imagePath).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
    };
    return mimeMap[ext] ?? 'image/jpeg';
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
    let cleanJson = (jsonStr || '{}').trim();
    if (cleanJson.startsWith('```json')) {
      cleanJson = cleanJson.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    } else if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
    }

    const firstBrace = cleanJson.indexOf('{');
    const lastBrace = cleanJson.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleanJson = cleanJson.substring(firstBrace, lastBrace + 1);
    }

    const parsedJson = JSON.parse(cleanJson);

    // Tentative de validation par UnifiedMenuExtractionSchema (100% direct LLM)
    try {
      const unifiedData = UnifiedMenuExtractionSchema.parse(parsedJson);
      const raw_text = unifiedData.raw_text || '';
      const devise = unifiedData.devise || 'MAD';

      if (!unifiedData.categories || unifiedData.categories.length === 0) {
        throw new InternalServerErrorException(
          "Gemini Vision n'a détecté aucun plat dans l'image. Vérifiez la qualité de la photo.",
        );
      }

      // Nettoyage du bruit OCR/LLM et défusion multilingue
      const sanitizedCategoriesDto = sanitizeMenuCategories(unifiedData.categories);

      const categories: ParsedCategorie[] = sanitizedCategoriesDto.map((cat) => ({
        nom: typeof cat.nom === 'string' ? cat.nom : cat.nom?.fr || cat.nom_original || 'Catégorie',
        plats: cat.plats.map((p) => ({
          nom: typeof p.nom === 'string' ? p.nom : p.nom?.fr || p.nom_original || 'Plat',
          nom_ar: typeof p.nom === 'object' && p.nom?.ar && p.nom.ar !== p.nom?.fr ? p.nom.ar : null,
          prix: typeof p.prix === 'number' ? p.prix : null,
          devise,
          incertitude: p.prix === null ? 'prix_manquant' : undefined,
        })),
      }));

      const totalLignes = (raw_text || '').split(/\r?\n/).length;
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
        devise,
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
        enriched_dto: { categories: sanitizedCategoriesDto },
      };
    } catch (err: any) {
      if (err instanceof InternalServerErrorException) throw err;

      // Fallback de secours si le format est l'ancien LlmVisionSchema
      const validatedData = LlmVisionSchema.parse(parsedJson);
      const raw_text = validatedData.raw_text;
      const devise = validatedData.devise || 'DH';

      const categories: ParsedCategorie[] = validatedData.categories.map((cat) => ({
        nom: cat.nom,
        plats: cat.plats.map((p) => ({
          nom: p.nom,
          nom_ar: (p as any).nom_ar ?? null,
          prix: p.prix as number | null,
          devise,
          incertitude: p.prix === null ? 'prix_manquant' : undefined,
        })),
      }));

      return {
        raw_text,
        devise,
        structured_data: {
          categories,
          stats: {
            totalLignes: raw_text.split(/\r?\n/).length,
            totalCategories: categories.length,
            totalPlats: categories.reduce((acc, c) => acc + c.plats.length, 0),
            platsAvecPrix: categories.reduce((acc, c) => acc + c.plats.filter((p) => p.prix !== null).length, 0),
            platsSansPrix: categories.reduce((acc, c) => acc + c.plats.filter((p) => p.prix === null).length, 0),
            lignesIgnorees: 0,
            lignesBruitees: 0,
          },
        },
      };
    }
  }

}
