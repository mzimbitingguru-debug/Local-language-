import { DemoTranslationProvider } from './demoProvider.ts';
import { GeminiTranslationProvider } from './geminiProvider.ts';
import type { TranslationProvider } from './types.ts';

let cachedProvider: TranslationProvider | null = null;
let cachedKeySignature: string | null = null;

/**
 * Resolves the configured translation & detection provider.
 * Provider-independent: add new adapters here and select via TRANSLATION_PROVIDER.
 *
 * - TRANSLATION_PROVIDER="demo" forces demo mode.
 * - TRANSLATION_PROVIDER="gemini" selects Gemini (returns an error on call if key is missing).
 * - Unset: uses Gemini when GEMINI_API_KEY is present, otherwise falls back to clearly labelled demo mode.
 */
export function getActiveProvider(): TranslationProvider {
  const modePref = (process.env.TRANSLATION_PROVIDER || '').trim().toLowerCase();
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const model = (process.env.GEMINI_MODEL || '').trim();
  const signature = `${modePref}|${hasGeminiKey ? '1' : '0'}|${model}`;

  if (cachedProvider && cachedKeySignature === signature) {
    return cachedProvider;
  }

  let provider: TranslationProvider;
  if (modePref === 'demo') {
    provider = new DemoTranslationProvider();
  } else if (modePref === 'gemini') {
    provider = new GeminiTranslationProvider();
  } else {
    provider = hasGeminiKey ? new GeminiTranslationProvider() : new DemoTranslationProvider();
  }

  cachedProvider = provider;
  cachedKeySignature = signature;
  return provider;
}
