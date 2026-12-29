import {
  DETECTION_SUPPORTED_LANGUAGES,
  LANGUAGE_BY_ID,
  TRANSLATION_SUPPORTED_LANGUAGES,
} from '../../src/data/kenyanLanguages.ts';
import { formatPairLabel } from '../../src/lib/languageUtils.ts';
import type {
  DetectionResult,
  ProviderCapabilities,
  TranslationResult,
} from '../../src/types/translation.ts';
import type { TranslateInput, TranslationProvider } from './types.ts';

interface VerifiedPhraseEntry {
  id: string;
  /** Real, widely verified everyday expressions across Kenyan communities for demo mode only */
  forms: Partial<Record<string, string>>;
}

/**
 * Small, transparently labelled set of well-known greetings and everyday phrases
 * strictly for previewing app flows when live provider credentials are not configured.
 * Arbitrary text is NEVER fabricated as a fake translation.
 */
export const DEMO_VERIFIED_PHRASES: readonly VerifiedPhraseEntry[] = [
  {
    id: 'greeting_how_are_you',
    forms: {
      kiswahili: 'Habari yako?',
      english: 'How are you?',
      gikuyu: 'Ũhoro waku?',
      dholuo: 'Idhi nade?',
      kikamba: 'Ũvoo waku?',
      somali: 'Sidee tahay?',
    },
  },
  {
    id: 'thank_you',
    forms: {
      kiswahili: 'Asante sana',
      english: 'Thank you very much',
      gikuyu: 'Nĩ wega mũno',
      dholuo: 'Erokamano ahinya',
      kikamba: 'Nĩ asante mũno',
      somali: 'Waad mahadsan tahay',
    },
  },
  {
    id: 'good_morning',
    forms: {
      kiswahili: 'Habari za asubuhi',
      english: 'Good morning',
      gikuyu: 'Wĩ mwega rũciinĩ?',
      dholuo: 'Oyawore',
      kikamba: 'Wĩ mũseo kĩoko?',
      somali: 'Subax wanaagsan',
    },
  },
  {
    id: 'welcome',
    forms: {
      kiswahili: 'Karibu sana',
      english: 'You are welcome',
      gikuyu: 'Ũka na wega',
      dholuo: 'Marwaki',
      kikamba: 'Karibu mũno',
      somali: 'Ku soo dhawoow',
    },
  },
];

function normalizeDemoPhrase(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[?!.,'’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findMatchingPhrase(text: string): { entry: VerifiedPhraseEntry; matchedLangId: string } | null {
  const norm = normalizeDemoPhrase(text);
  for (const entry of DEMO_VERIFIED_PHRASES) {
    for (const [langId, form] of Object.entries(entry.forms)) {
      if (form && normalizeDemoPhrase(form) === norm) {
        return { entry, matchedLangId: langId };
      }
    }
  }
  return null;
}

export class DemoTranslationProvider implements TranslationProvider {
  readonly id = 'demo';
  readonly label = 'Demo mode (sample phrases only)';
  readonly mode = 'demo' as const;

  isConfigured(): boolean {
    return true;
  }

  getCapabilities(): ProviderCapabilities {
    return {
      providerId: this.id,
      providerLabel: this.label,
      mode: 'demo',
      confidenceDescription:
        'Demo mode only checks a small set of verified example phrases and does not perform live statistical language detection.',
      supportsBridgeTranslation: true,
      availableBridgeLanguageIds: ['kiswahili', 'english'],
      supportedDetectionIds: DETECTION_SUPPORTED_LANGUAGES.map((l) => l.id),
      supportedTranslationIds: TRANSLATION_SUPPORTED_LANGUAGES.map((l) => l.id),
      notes:
        'No live translation credentials are configured on the server. Only listed sample greetings can be previewed; arbitrary text is not fabricated.',
    };
  }

  async detectLanguage(text: string): Promise<DetectionResult> {
    const match = findMatchingPhrase(text);

    if (match) {
      const lang = LANGUAGE_BY_ID[match.matchedLangId];
      return {
        mode: 'demo',
        providerLabel: this.label,
        detectedLanguageId: lang?.id ?? null,
        detectedLanguageName: lang?.displayName ?? null,
        languageCode: lang?.languageCode ?? null,
        supportStatus: lang?.status ?? null,
        confidence: null,
        confidenceSource: 'verified_sample',
        isUncertain: false,
        alternatives: [],
        note: 'Demo mode matched a known sample phrase. Configure a live provider on the server for general text detection.',
      };
    }

    return {
      mode: 'demo',
      providerLabel: this.label,
      detectedLanguageId: null,
      detectedLanguageName: null,
      languageCode: null,
      supportStatus: null,
      confidence: null,
      confidenceSource: 'unavailable',
      isUncertain: true,
      alternatives: [],
      note: 'Demo mode does not guess languages for arbitrary text. Select the language manually or configure a live server provider.',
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

    const match = findMatchingPhrase(input.text);
    if (!match) {
      return {
        mode: 'demo',
        providerLabel: this.label,
        available: false,
        sourceLanguageId: input.sourceLanguageId,
        sourceLanguageName: source?.displayName ?? input.sourceLanguageId,
        targetLanguageId: input.targetLanguageId,
        targetLanguageName: target?.displayName ?? input.targetLanguageId,
        route: input.route,
        bridgeLanguageId: input.bridgeLanguageId,
        bridgeLanguageName: bridge?.displayName ?? null,
        intermediateText: null,
        translatedText: null,
        pairLabel,
        note: 'Demo mode only previews listed sample greetings and never fabricates translations. Configure GEMINI_API_KEY on the server to translate custom text.',
      };
    }

    const translated = match.entry.forms[input.targetLanguageId];
    const bridgeText = bridge ? match.entry.forms[bridge.id] ?? null : null;

    if (!translated) {
      return {
        mode: 'demo',
        providerLabel: this.label,
        available: false,
        sourceLanguageId: input.sourceLanguageId,
        sourceLanguageName: source?.displayName ?? input.sourceLanguageId,
        targetLanguageId: input.targetLanguageId,
        targetLanguageName: target?.displayName ?? input.targetLanguageId,
        route: input.route,
        bridgeLanguageId: input.bridgeLanguageId,
        bridgeLanguageName: bridge?.displayName ?? null,
        intermediateText: bridgeText,
        translatedText: null,
        pairLabel,
        note: `A verified demo sample for ${target?.displayName ?? input.targetLanguageId} is not yet included. Configure a live server provider to translate this pair.`,
      };
    }

    return {
      mode: 'demo',
      providerLabel: this.label,
      available: true,
      sourceLanguageId: input.sourceLanguageId,
      sourceLanguageName: source?.displayName ?? input.sourceLanguageId,
      targetLanguageId: input.targetLanguageId,
      targetLanguageName: target?.displayName ?? input.targetLanguageId,
      route: input.route,
      bridgeLanguageId: input.bridgeLanguageId,
      bridgeLanguageName: bridge?.displayName ?? null,
      intermediateText: input.route === 'bridge' ? bridgeText : null,
      translatedText: translated,
      pairLabel,
      note:
        input.route === 'bridge' && bridge
          ? `Demo sample shown via ${bridge.displayName} bridge. Not a live translation result.`
          : 'Demo sample phrase only. Configure a live provider on the server for custom translations.',
    };
  }
}
