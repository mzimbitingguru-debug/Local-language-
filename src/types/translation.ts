import type { SupportStatus } from '../data/kenyanLanguages.ts';

export type ProviderMode = 'live' | 'demo';

export type TranslationRouteType = 'direct' | 'bridge';

export interface ProviderCapabilities {
  providerId: string;
  providerLabel: string;
  mode: ProviderMode;
  confidenceDescription: string;
  supportsBridgeTranslation: boolean;
  availableBridgeLanguageIds: string[];
  supportedDetectionIds: string[];
  supportedTranslationIds: string[];
  notes: string;
}

export interface DetectionAlternative {
  languageId: string;
  displayName: string;
  confidence: number | null;
}

export interface DetectionResult {
  mode: ProviderMode;
  providerLabel: string;
  detectedLanguageId: string | null;
  detectedLanguageName: string | null;
  languageCode: string | null;
  supportStatus: SupportStatus | null;
  /** Value between 0 and 1 if provided, otherwise null */
  confidence: number | null;
  /** Plain-language explanation of what the confidence number means */
  confidenceSource: 'model_estimate' | 'verified_sample' | 'unavailable';
  isUncertain: boolean;
  alternatives: DetectionAlternative[];
  note: string;
}

export interface TranslationResult {
  mode: ProviderMode;
  providerLabel: string;
  available: boolean;
  sourceLanguageId: string;
  sourceLanguageName: string;
  targetLanguageId: string;
  targetLanguageName: string;
  route: TranslationRouteType;
  bridgeLanguageId: string | null;
  bridgeLanguageName: string | null;
  intermediateText: string | null;
  translatedText: string | null;
  /** Plain-language explanation of route, caveats, or why unavailable */
  note: string;
  pairLabel: string;
}

export interface ApiErrorPayload {
  error: string;
  code:
    | 'INVALID_INPUT'
    | 'EMPTY_INPUT'
    | 'TEXT_TOO_LONG'
    | 'UNKNOWN_LANGUAGE'
    | 'UNSUPPORTED_PAIR'
    | 'SAME_LANGUAGE'
    | 'PROVIDER_ERROR'
    | 'RATE_LIMITED'
    | 'NOT_FOUND';
  details?: string;
}

export type SuggestionCategory =
  | 'missing_language'
  | 'incorrect_translation'
  | 'wrong_detection'
  | 'language_name_update'
  | 'other';

export interface SuggestionPayload {
  category: SuggestionCategory;
  languageName: string;
  alternativeName?: string;
  sourceLanguageId?: string;
  targetLanguageId?: string;
  description: string;
}

export interface SuggestionReceipt {
  id: string;
  category: SuggestionCategory;
  receivedAt: string;
  message: string;
  storedLocallyOnly?: boolean;
}
