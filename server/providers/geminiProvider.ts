import { GoogleGenAI } from '@google/genai';
import { APP_CONFIG } from '../../src/config/app.ts';
import {
  DETECTION_SUPPORTED_LANGUAGES,
  LANGUAGE_BY_ID,
  TRANSLATION_SUPPORTED_LANGUAGES,
} from '../../src/data/kenyanLanguages.ts';
import { formatPairLabel } from '../../src/lib/languageUtils.ts';
import type {
  DetectionAlternative,
  DetectionResult,
  ProviderCapabilities,
  TranslationResult,
} from '../../src/types/translation.ts';
import type { TranslateInput, TranslationProvider } from './types.ts';

function formatLanguageDescriptor(id: string): string {
  const lang = LANGUAGE_BY_ID[id];
  if (!lang) return id;
  const code = lang.languageCode ? `ISO: ${lang.languageCode}` : 'no official ISO code';
  const alts = lang.alternativeNames.length > 0 ? `; also known as ${lang.alternativeNames.join(', ')}` : '';
  return `- id="${lang.id}": ${lang.displayName} (${code}, ${lang.family}${alts})`;
}

export class GeminiTranslationProvider implements TranslationProvider {
  readonly id = 'gemini';
  readonly label = 'Gemini server-side provider';
  readonly mode = 'live' as const;

  private readonly model: string;
  private client: GoogleGenAI | null = null;

  constructor() {
    this.model = process.env.GEMINI_MODEL?.trim() || 'gemini-helium';
  }

  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  }

  private getClient(): GoogleGenAI {
    if (!this.client) {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        throw new Error('Provider credentials are not configured on the server.');
      }
      this.client = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });
    }
    return this.client;
  }

  getCapabilities(): ProviderCapabilities {
    return {
      providerId: this.id,
      providerLabel: this.label,
      mode: 'live',
      confidenceDescription:
        'Detection confidence is an estimate reported by the AI model, not a calibrated statistical score.',
      supportsBridgeTranslation: true,
      availableBridgeLanguageIds: ['kiswahili', 'english'],
      supportedDetectionIds: DETECTION_SUPPORTED_LANGUAGES.map((l) => l.id),
      supportedTranslationIds: TRANSLATION_SUPPORTED_LANGUAGES.map((l) => l.id),
      notes:
        'Live translations are generated server-side using your configured Gemini API key. Local-to-local pairs route transparently via Kiswahili or English. Submitted text is sent with store: false.',
    };
  }

  async detectLanguage(text: string, candidateLanguageIds: string[]): Promise<DetectionResult> {
    const ai = this.getClient();
    const allowedSet = new Set(candidateLanguageIds);
    const languageListText = candidateLanguageIds.map(formatLanguageDescriptor).join('\n');

    const interaction = await ai.interactions.create({
      model: this.model,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      system_instruction: [
        'You are a careful language-identification assistant focused strictly on languages spoken in Kenya.',
        'Classify the user text ONLY into one of the allowed language IDs provided below.',
        'If the text is clearly outside this list (for example French, Japanese, or gibberish), or is too short/ambiguous to distinguish reliably, return detectedLanguageId as null and isUncertain as true.',
        'Do not treat Kenya as having one local language. Distinguish carefully between related languages (e.g., Gĩkũyũ vs Kĩembu vs Kĩmĩĩrũ vs Kĩkamba; Kiswahili vs Kĩgĩriama vs Sheng).',
        'Return a conservative confidence estimate between 0 and 1. Lower the confidence when text is short or mixed.',
        'Never invent language IDs or codes.',
        'Allowed Kenya-focused languages:',
        languageListText,
      ].join('\n'),
      input: text,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detectedLanguageId: {
              type: ['string', 'null'],
              description: 'One of the allowed id values, or null if uncertain or outside the list.',
            },
            confidence: {
              type: ['number', 'null'],
              description: 'Estimated confidence between 0.0 and 1.0, or null if unable to estimate.',
            },
            isUncertain: {
              type: 'boolean',
              description: 'True if the identification is ambiguous, very short, mixed, or outside the configured list.',
            },
            alternatives: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  languageId: { type: 'string' },
                  confidence: { type: ['number', 'null'] },
                },
                required: ['languageId', 'confidence'],
              },
            },
            note: {
              type: 'string',
              description: 'One concise plain-language sentence explaining the result or ambiguity.',
            },
          },
          required: ['detectedLanguageId', 'confidence', 'isUncertain', 'alternatives', 'note'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim() || '{}';
    let parsed: {
      detectedLanguageId?: string | null;
      confidence?: number | null;
      isUncertain?: boolean;
      alternatives?: Array<{ languageId?: string; confidence?: number | null }>;
      note?: string;
    };
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new Error('The detection provider returned an unreadable response.');
    }

    const detectedId =
      typeof parsed.detectedLanguageId === 'string' && allowedSet.has(parsed.detectedLanguageId)
        ? parsed.detectedLanguageId
        : null;

    const lang = detectedId ? LANGUAGE_BY_ID[detectedId] : undefined;
    const confidence =
      typeof parsed.confidence === 'number' && Number.isFinite(parsed.confidence)
        ? Math.max(0, Math.min(1, parsed.confidence))
        : null;

    const isUncertain =
      Boolean(parsed.isUncertain) ||
      !lang ||
      (confidence !== null && confidence < APP_CONFIG.uncertainConfidenceThreshold);

    const alternatives: DetectionAlternative[] = Array.isArray(parsed.alternatives)
      ? parsed.alternatives
          .filter(
            (item): item is { languageId: string; confidence: number | null } =>
              typeof item?.languageId === 'string' &&
              allowedSet.has(item.languageId) &&
              item.languageId !== detectedId,
          )
          .slice(0, 3)
          .map((item) => ({
            languageId: item.languageId,
            displayName: LANGUAGE_BY_ID[item.languageId]?.displayName ?? item.languageId,
            confidence:
              typeof item.confidence === 'number' && Number.isFinite(item.confidence)
                ? Math.max(0, Math.min(1, item.confidence))
                : null,
          }))
      : [];

    const fallbackNote = !lang
      ? 'Could not confidently match this text to a configured Kenyan language. Please choose the language manually.'
      : isUncertain
        ? `Low certainty match for ${lang.displayName}. Please confirm or correct it below.`
        : `Estimated match for ${lang.displayName}.`;

    return {
      mode: 'live',
      providerLabel: this.label,
      detectedLanguageId: lang?.id ?? null,
      detectedLanguageName: lang?.displayName ?? null,
      languageCode: lang?.languageCode ?? null,
      supportStatus: lang?.status ?? null,
      confidence,
      confidenceSource: confidence !== null ? 'model_estimate' : 'unavailable',
      isUncertain,
      alternatives,
      note: typeof parsed.note === 'string' && parsed.note.trim() ? parsed.note.trim().slice(0, 240) : fallbackNote,
    };
  }

  private async runSingleTranslationStep(params: {
    text: string;
    sourceId: string;
    targetId: string;
  }): Promise<{ translation: string; note: string; confident: boolean }> {
    const ai = this.getClient();
    const source = LANGUAGE_BY_ID[params.sourceId];
    const target = LANGUAGE_BY_ID[params.targetId];
    if (!source || !target) {
      throw new Error('Invalid language pair.');
    }

    const interaction = await ai.interactions.create({
      model: this.model,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      system_instruction: [
        `Translate the user text from ${source.displayName}${source.languageCode ? ` (ISO ${source.languageCode})` : ''} to ${target.displayName}${target.languageCode ? ` (ISO ${target.languageCode})` : ''}.`,
        'Preserve meaning, respect, names, and tone faithfully.',
        'Do not add commentary, greetings, or explanations inside the translatedText field.',
        'Use natural, respectful phrasing for the target Kenyan language.',
        'If you genuinely cannot produce a reliable translation for this language, set confident to false and explain briefly in note.',
        'Respond strictly in the requested JSON format.',
      ].join('\n'),
      input: params.text,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            translatedText: {
              type: 'string',
              description: 'The translated text only.',
            },
            confident: {
              type: 'boolean',
              description: 'True if this translation is reasonably reliable; false if quality is uncertain.',
            },
            note: {
              type: 'string',
              description: 'Optional brief caution (empty string if no caveat is needed).',
            },
          },
          required: ['translatedText', 'confident', 'note'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim() || '{}';
    let parsed: { translatedText?: string; confident?: boolean; note?: string };
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new Error('The translation provider returned an unreadable response.');
    }

    const translation = typeof parsed.translatedText === 'string' ? parsed.translatedText.trim() : '';
    if (!translation) {
      throw new Error('The translation provider returned an empty result.');
    }

    return {
      translation,
      confident: parsed.confident !== false,
      note: typeof parsed.note === 'string' ? parsed.note.trim().slice(0, 260) : '',
    };
  }

  async translateText(input: TranslateInput): Promise<TranslationResult> {
    const source = LANGUAGE_BY_ID[input.sourceLanguageId];
    const target = LANGUAGE_BY_ID[input.targetLanguageId];
    const bridge = input.bridgeLanguageId ? LANGUAGE_BY_ID[input.bridgeLanguageId] : null;
    const pairLabel = formatPairLabel(
      source?.displayName ?? input.sourceLanguageId,
      target?.displayName ?? input.targetLanguageId,
      bridge?.displayName,
    );

    if (input.route === 'bridge' && bridge) {
      const stepOne = await this.runSingleTranslationStep({
        text: input.text,
        sourceId: input.sourceLanguageId,
        targetId: bridge.id,
      });

      const stepTwo = await this.runSingleTranslationStep({
        text: stepOne.translation,
        sourceId: bridge.id,
        targetId: input.targetLanguageId,
      });

      const notes: string[] = [
        `Translated via ${bridge.displayName} because direct ${source?.displayName ?? input.sourceLanguageId} to ${target?.displayName ?? input.targetLanguageId} translation is not yet available.`,
      ];
      if (!stepOne.confident || !stepTwo.confident || source?.status === 'limited' || target?.status === 'limited') {
        notes.push('Automated accuracy may be limited for this pair—please verify important details with a fluent speaker.');
      }
      if (stepTwo.note) notes.push(stepTwo.note);

      return {
        mode: 'live',
        providerLabel: this.label,
        available: true,
        sourceLanguageId: input.sourceLanguageId,
        sourceLanguageName: source?.displayName ?? input.sourceLanguageId,
        targetLanguageId: input.targetLanguageId,
        targetLanguageName: target?.displayName ?? input.targetLanguageId,
        route: 'bridge',
        bridgeLanguageId: bridge.id,
        bridgeLanguageName: bridge.displayName,
        intermediateText: stepOne.translation,
        translatedText: stepTwo.translation,
        pairLabel,
        note: notes.join(' '),
      };
    }

    const directStep = await this.runSingleTranslationStep({
      text: input.text,
      sourceId: input.sourceLanguageId,
      targetId: input.targetLanguageId,
    });

    const notes: string[] = [];
    if (!directStep.confident || source?.status === 'limited' || target?.status === 'limited') {
      notes.push('Automated accuracy can be limited for this language—verify nuanced meaning with a fluent speaker.');
    }
    if (directStep.note) {
      notes.push(directStep.note);
    }

    return {
      mode: 'live',
      providerLabel: this.label,
      available: true,
      sourceLanguageId: input.sourceLanguageId,
      sourceLanguageName: source?.displayName ?? input.sourceLanguageId,
      targetLanguageId: input.targetLanguageId,
      targetLanguageName: target?.displayName ?? input.targetLanguageId,
      route: 'direct',
      bridgeLanguageId: null,
      bridgeLanguageName: null,
      intermediateText: null,
      translatedText: directStep.translation,
      pairLabel,
      note:
        notes.join(' ') ||
        `Direct translation from ${source?.displayName ?? input.sourceLanguageId} to ${target?.displayName ?? input.targetLanguageId}.`,
    };
  }
}
