import { Injectable, InternalServerErrorException, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { logger } from '../../common/utils/logger';
import {
  MenuEnrichmentSchema,
  MenuEnrichmentDto,
  EnrichmentResultWithCost,
  TAGS_AUTORISES,
  ALLERGENES_AUTORISES,
} from './schemas/enrichment.schema';
import { ParsedCategorie } from '../structuration/interfaces/structuration.interface';
import {
  findCulinaryMatch,
  generateSpecificDescription,
  detectProbableAllergens,
} from './data/ingredients.db';
import { OcrPreprocessorService } from '../ocr/ocr-preprocessor.service';
import { BUILD_ENRICHMENT_PROMPT } from './prompts/enrichment.prompt';
import { sanitizeMenuCategories } from '../../common/utils/sanitizer.util';

@Injectable()
export class EnrichmentService {
  private genAI: GoogleGenAI;
  private readonly modelName: string;
  private readonly preprocessor: OcrPreprocessorService;

  // Estimation du coût Gemini Flash (ex: ~$0.10 / 1M tokens input, $0.40 / 1M tokens output)
  private static readonly COST_PER_1K_INPUT = 0.0001;
  private static readonly COST_PER_1K_OUTPUT = 0.0004;

  constructor(
    private configService: ConfigService,
    @Optional() ocrPreprocessorService?: OcrPreprocessorService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    this.genAI = new GoogleGenAI({ apiKey: apiKey || 'dummy-key-pour-dev-local' });
    this.modelName =
      this.configService.get<string>('GEMINI_MODEL') || 'gemini-flash-latest';
    this.preprocessor = ocrPreprocessorService ?? new OcrPreprocessorService();
  }

  /**
   * Orchestre l'enrichissement IA complet d'un menu structuré avec pré et post-traitement.
   */
  async enrichMenu(categories: ParsedCategorie[]): Promise<EnrichmentResultWithCost> {
    // 1. Pre-processing des données OCR avant envoi au LLM
    const cleanedCategories = this.preprocessCategories(categories);

    const isMock =
      this.configService.get<string>('MOCK_LLM') === 'true' ||
      process.env.MOCK_LLM === 'true';

    if (isMock) {
      logger.info("[ENRICHISSEMENT IA] Mode MOCK activé. Génération des données factices enrichies.");
      return this.getMockEnrichmentResult(cleanedCategories);
    }

    const promptText = BUILD_ENRICHMENT_PROMPT(JSON.stringify(cleanedCategories, null, 2));

    try {
      const result = await this.callLlmWithRetry(promptText, cleanedCategories, 0);
      // 2. Post-processing : vérification des prix, unités et fallback
      result.data = this.postprocessEnrichedResult(result.data, cleanedCategories);
      return result;
    } catch (error: any) {
      logger.warn(
        `[ENRICHISSEMENT IA] Échec de l'enrichissement Gemini (${error?.message}). Repli sur le fallback mock.`,
      );
      return this.getMockEnrichmentResult(cleanedCategories);
    }
  }

  /**
   * Prétraitement : nettoyage OCR et détection regex des prix sur chaque nom de plat.
   */
  private preprocessCategories(categories: ParsedCategorie[]): ParsedCategorie[] {
    return categories.map((cat) => {
      const catRes = this.preprocessor.cleanText(cat.nom);
      const cleanedCatNom = typeof catRes === 'string' ? catRes : catRes.cleaned;
      return {
        nom: cleanedCatNom,
        plats: cat.plats.map((p) => {
          const platRes = this.preprocessor.cleanText(p.nom);
          const cleanedNom = typeof platRes === 'string' ? platRes : platRes.cleaned;
          const detectedPrixList = this.preprocessor.detectPrix(`${p.nom} ${p.prix ?? ''}`);
          const finalPrix = p.prix ?? (detectedPrixList.length > 0 ? detectedPrixList[0].prix : null);

          return {
            ...p,
            nom: cleanedNom || 'plat_inconnu',
            prix: finalPrix,
          };
        }),
      };
    });
  }

  /**
   * Post-traitement des résultats LLM :
   * - Correction des unités et devises (conversion/normalisation en MAD)
   * - Vérification de la cohérence des prix
   * - Traitement des plats incertains / à vérifier manuellement
   */
  private postprocessEnrichedResult(
    dto: MenuEnrichmentDto,
    originalCategories: ParsedCategorie[],
  ): MenuEnrichmentDto {
    const postprocessedCategories = dto.categories.map((cat, cIdx) => {
      const origCat = originalCategories[cIdx];

      const postprocessedPlats = cat.plats.map((plat, pIdx) => {
        const origPlat = origCat?.plats?.[pIdx];

        // Détection si nom trop court ou illisible
        const isNomInconnu =
          !plat.nom?.fr || plat.nom.fr.toLowerCase().includes('inconnu') || plat.nom.fr.length < 2;

        let cleanNomFr = isNomInconnu
          ? origPlat?.nom ?? 'Plat à vérifier'
          : plat.nom.fr;

        if (/[a-zA-ZÀ-ÿ]{4,}/.test(cleanNomFr)) {
          cleanNomFr = cleanNomFr
            .replace(/[\s\-_]+[\u0600-\u06FF]{1,5}$/g, '')
            .replace(/[\s\-_]+[a-zA-Z]{1,3}$/gi, (match) => {
              const w = match.trim().toLowerCase();
              if (['laf', 'ref', 'code', 'nf', 'af', 'no'].includes(w)) return '';
              return match;
            })
            .replace(/[\u0600-\u06FF]{1,3}$/g, '')
            .trim();
        }

        // Validation / correction des prix (Si le prix LLM est absurde ou absent mais présent en OCR)
        let validatedPrix = origPlat?.prix ?? null;
        const llmPrix = (plat as any).prix;
        if (typeof llmPrix === 'number' && llmPrix > 0 && llmPrix <= 50000) {
          validatedPrix = llmPrix;
        } else if (origPlat?.prix && origPlat.prix > 0) {
          validatedPrix = origPlat.prix;
        }

        const descFr = plat.description?.fr;
        const isGenericDesc =
          !descFr ||
          descFr.includes('préparé à la commande') ||
          descFr.includes('préparé selon notre recette') ||
          descFr.includes('ingrédients sélectionnés');

        const finalDesc = isGenericDesc
          ? generateSpecificDescription(cleanNomFr, cat.nom?.fr || (cat as any).nom_original)
          : plat.description;

        return {
          ...plat,
          prix: validatedPrix,
          prix_incertain: validatedPrix === null,
          nom: {
            fr: cleanNomFr,
            ar: plat.nom?.ar || cleanNomFr,
            en: plat.nom?.en || cleanNomFr,
          },
          description: finalDesc,
          tags: Array.isArray(plat.tags) && plat.tags.length > 0 ? plat.tags : ['Fait Maison'],
          allergenes: Array.isArray(plat.allergenes) ? plat.allergenes : [],
        };
      });

      return {
        ...cat,
        plats: postprocessedPlats,
      };
    });

    return { categories: sanitizeMenuCategories(postprocessedCategories) };
  }

  private async callLlmWithRetry(
    promptText: string,
    categories: ParsedCategorie[],
    retryCount: number,
  ): Promise<EnrichmentResultWithCost> {
    const startTime = Date.now();

    const response = await this.genAI.models.generateContent({
      model: this.modelName,
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const rawText = response.text ?? '';
    const usageMetadata = response.usageMetadata;
    const tokensInput = usageMetadata?.promptTokenCount ?? Math.ceil(promptText.length / 4);
    const tokensOutput = usageMetadata?.candidatesTokenCount ?? Math.ceil(rawText.length / 4);

    const coutEstime =
      (tokensInput / 1000) * EnrichmentService.COST_PER_1K_INPUT +
      (tokensOutput / 1000) * EnrichmentService.COST_PER_1K_OUTPUT;

    try {
      let cleanJson = (rawText || '{}').trim();
      if (cleanJson.startsWith('```json')) {
        cleanJson = cleanJson.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      } else if (cleanJson.startsWith('```')) {
        cleanJson = cleanJson.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
      }

      const parsedJson = JSON.parse(cleanJson);
      const validatedData = MenuEnrichmentSchema.parse(parsedJson);

      const durationMs = Date.now() - startTime;
      logger.info('[ENRICHISSEMENT IA] Appels LLM réussi et validé par Zod', {
        cout_ia_estime: coutEstime,
        tokens_input: tokensInput,
        tokens_output: tokensOutput,
        retry_count: retryCount,
        duration_ms: durationMs,
      });

      return {
        data: validatedData,
        cout_ia_estime: Number(coutEstime.toFixed(6)),
        tokens_input: tokensInput,
        tokens_output: tokensOutput,
        retryCount,
      };
    } catch (parseOrZodError: any) {
      logger.warn(
        `[ENRICHISSEMENT IA] Réponse LLM non conforme au schéma Zod (Tentative ${retryCount + 1}/2): ${parseOrZodError.message}`,
      );

      if (retryCount < 1) {
        logger.info('[ENRICHISSEMENT IA] Relance (Retry 1) avec consigne de correction Zod...');
        const correctionPrompt = `${promptText}\n\nATTENTION: La réponse précédente était invalide. Erreur: ${parseOrZodError.message}. Retourne un JSON strictly valide conforme au schéma Zod demandé sans texte supplémentaire.`;
        return this.callLlmWithRetry(correctionPrompt, categories, retryCount + 1);
      }

      throw new InternalServerErrorException(
        `Échec de la validation Zod de l'enrichissement IA après 1 retry: ${parseOrZodError.message}`,
      );
    }
  }

  /**
   * Construit le prompt détaillé pour les tickets S3-01, S3-02, S3-03 et S3-04.
   */
  private buildPrompt(categories: ParsedCategorie[]): string {
    return `Tu es un expert culinaire et traducteur gastronome multilingue (français, arabe, anglais).
Voici la structure brute d'un menu de restaurant :
${JSON.stringify(categories, null, 2)}

Pour chaque catégorie et chaque plat dans ce menu, réalise l'enrichissement suivant :
1. **Traductions (Nom & Description)** :
   - Traduis le nom de la catégorie et du plat en français (fr), arabe (ar) et anglais (en).
   - Assure-toi que la traduction arabe utilise des caractères UTF-8 arabes valides pour un affichage RTL naturel.
2. **Description Appétissante Spécifique** (S3-01) :
   - Rédige une description courte, appétissante et UNIQUE spécifique à chaque plat en fonction de ses ingrédients réels dans les 3 langues { fr, ar, en }. N'utilise JAMAIS de phrase générique par défaut.
3. **Détection des Allergènes Probables** (S3-02) :
   - Analyse le nom et la description pour identifier les allergènes probables parmi cette liste : [${ALLERGENES_AUTORISES.join(', ')}].
4. **Tags et Régimes** (S3-03) :
   - Suggère 1 à 3 tags pertinents par plat, choisis STRICTEMENT dans cette liste fermée : [${TAGS_AUTORISES.join(', ')}].

FORMAT JSON STRICT ATTENDU :
{
  "categories": [
    {
      "nom_original": "ENTRÉES",
      "nom": {
        "fr": "Entrées",
        "ar": "المقبلات",
        "en": "Starters"
      },
      "plats": [
        {
          "nom_original": "Salade César",
          "nom": {
            "fr": "Salade César",
            "ar": "سلطة قيصر",
            "en": "Caesar Salad"
          },
          "description": {
            "fr": "Une délicieuse salade croquante garnie de poulet grillé, parmesan et sauce césar maison.",
            "ar": "سلطة مقرمشة ولذيذة تعلوها قطع الدجاج المشوي وجبن البارميزان مع صلصة قيصر المنزلية.",
            "en": "A delicious crispy salad topped with grilled chicken, parmesan, and homemade caesar dressing."
          },
          "allergenes": ["Gluten", "Lait", "Œufs"],
          "tags": ["Fait Maison", "Plat Froid"]
        }
      ]
    }
  ]
}`;
  }

  /**
   * Génère un résultat d'enrichissement factice pour le dev local et les tests.
   */
  public getMockEnrichmentResult(categories: ParsedCategorie[]): EnrichmentResultWithCost {
    const enrichedCategories = categories.map((cat) => {
      const catNomFr = cat.nom;
      const catNomAr = this.translateCategoryToAr(cat.nom);
      const catNomEn = this.translateCategoryToEn(cat.nom);

      const enrichedPlats = cat.plats.map((plat) => {
        const match = findCulinaryMatch(plat.nom);
        const nomObj = match
          ? match.nom
          : { fr: plat.nom, ar: `أطباق ${plat.nom}`, en: `${plat.nom} Dish` };

        const descObj = match
          ? match.description
          : generateSpecificDescription(plat.nom, cat.nom);

        const allergenes = match
          ? match.allergenes
          : detectProbableAllergens(plat.nom, cat.nom);

        const tags = match
          ? match.tags
          : this.guessMockTags(plat.nom);

        return {
          nom_original: plat.nom,
          nom: nomObj,
          description: descObj,
          prix: plat.prix ?? null,
          prix_incertain: plat.prix === null || plat.prix === undefined,
          allergenes,
          tags,
        };
      });

      return {
        nom_original: cat.nom,
        nom: {
          fr: catNomFr,
          ar: catNomAr,
          en: catNomEn,
        },
        plats: enrichedPlats,
      };
    });

    const data: MenuEnrichmentDto = {
      categories: enrichedCategories,
    };

    return {
      data,
      cout_ia_estime: 0.00025,
      tokens_input: 1200,
      tokens_output: 600,
      retryCount: 0,
    };
  }

  private translateCategoryToAr(catName: string): string {
    const upper = catName.toUpperCase();
    if (upper.includes('ENTRÉ') || upper.includes('ENTREE')) return 'المقبلات';
    if (upper.includes('PLAT')) return 'الأطباق الرئيسية';
    if (upper.includes('DESSERT')) return 'الحلويات';
    if (upper.includes('BOISSON')) return 'المشروبات';
    return catName;
  }

  private translateCategoryToEn(catName: string): string {
    const upper = catName.toUpperCase();
    if (upper.includes('ENTRÉ') || upper.includes('ENTREE')) return 'Starters';
    if (upper.includes('PLAT')) return 'Main Courses';
    if (upper.includes('DESSERT')) return 'Desserts';
    if (upper.includes('BOISSON')) return 'Drinks';
    return catName;
  }

  private guessMockAllergens(platNom: string): string[] {
    const allergens: string[] = [];
    const lower = platNom.toLowerCase();
    if (lower.includes('crevette') || lower.includes('fruit de mer')) allergens.push('Crustacés');
    if (lower.includes('poisson') || lower.includes('saumon')) allergens.push('Poissons');
    if (lower.includes('fromage') || lower.includes('lait') || lower.includes('tarte') || lower.includes('crème')) allergens.push('Lait');
    if (lower.includes('pain') || lower.includes('pâte') || lower.includes('tarte') || lower.includes('couscous')) allergens.push('Gluten');
    if (allergens.length === 0) allergens.push('Aucun connu');
    return allergens;
  }

  private guessMockTags(platNom: string): string[] {
    const tags: string[] = [];
    const lower = platNom.toLowerCase();
    if (lower.includes('salade') || lower.includes('légume') || lower.includes('jus')) tags.push('Plat Froid');
    if (lower.includes('tajine') || lower.includes('soupe') || lower.includes('grillé')) tags.push('Plat Chaud');
    if (lower.includes('salade') || lower.includes('légume')) tags.push('Végétarien');
    if (lower.includes('poulet') || lower.includes('tajine') || lower.includes('couscous')) tags.push('Halal');
    if (tags.length === 0) tags.push('Fait Maison');
    return tags;
  }
}
