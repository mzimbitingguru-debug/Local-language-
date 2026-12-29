import type {
  DetectionResult,
  ProviderCapabilities,
  TranslationResult,
} from '../../src/types/translation.ts';

export interface TranslateInput {
  text: string;
  sourceLanguageId: string;
  targetLanguageId: string;
  bridgeLanguageId: string | null;
  route: 'direct' | 'bridge';
}

export interface TranslationProvider {
  readonly id: string;
  readonly label: string;
  readonly mode: 'live' | 'demo';
  isConfigured(): boolean;
  getCapabilities(): ProviderCapabilities;
  detectLanguage(text: string, candidateLanguageIds: string[]): Promise<DetectionResult>;
  translateText(input: TranslateInput): Promise<TranslationResult>;
}
