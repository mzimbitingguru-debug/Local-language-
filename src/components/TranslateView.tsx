import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Info,
  Loader2,
  Trash2,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app.ts';
import { BRIDGE_LANGUAGES, LANGUAGE_BY_ID } from '../data/kenyanLanguages.ts';
import {
  ApiRequestError,
  detectLanguageApi,
  translateTextApi,
  type DemoSamplePhrase,
} from '../lib/apiClient.ts';
import {
  canSwapPair,
  evaluateLanguagePair,
  formatConfidencePercent,
  formatPairLabel,
  getSupportStatusLabel,
  getUiStateSummary,
} from '../lib/languageUtils.ts';
import type {
  DetectionResult,
  ProviderMode,
  TranslationResult,
} from '../types/translation.ts';
import { LanguageSelectorSheet } from './LanguageSelectorSheet.tsx';
import { OfflineBanner } from './OfflineBanner.tsx';

interface TranslateViewProps {
  isOnline: boolean;
  providerMode: ProviderMode;
  providerLabel: string;
  demoSamplePhrases: DemoSamplePhrase[];
  preferredLanguageId: string | null;
  targetLanguageId: string;
  onChangePreferredLanguage: (id: string | null) => void;
  onChangeTargetLanguage: (id: string) => void;
  onOpenLanguages: () => void;
  onOpenPhrasebook?: () => void;
  handoff?: { text: string; sourceLanguageId: string; nonce: number } | null;
  onClearHandoff?: () => void;
  onSuggestIssue: (context: {
    category: 'incorrect_translation' | 'wrong_detection' | 'missing_language';
    languageName: string;
    sourceLanguageId?: string;
    targetLanguageId?: string;
  }) => void;
}

export function TranslateView({
  isOnline,
  providerMode,
  providerLabel,
  demoSamplePhrases,
  preferredLanguageId,
  targetLanguageId,
  onChangePreferredLanguage,
  onChangeTargetLanguage,
  onOpenLanguages,
  onOpenPhrasebook,
  handoff,
  onClearHandoff,
  onSuggestIssue,
}: TranslateViewProps) {
  const [inputText, setInputText] = useState('');
  const [manualSourceId, setManualSourceId] = useState<string | null>(null);
  const [bridgeLanguageId, setBridgeLanguageId] = useState<string>(
    APP_CONFIG.defaultBridgeLanguageId,
  );
  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showBridgeText, setShowBridgeText] = useState(false);

  const [selectorMode, setSelectorMode] = useState<
    'source' | 'target' | 'preferred' | null
  >(null);

  useEffect(() => {
    if (!handoff) return;
    setInputText(handoff.text);
    setManualSourceId(handoff.sourceLanguageId);
    setDetection(null);
    setTranslation(null);
    setErrorMessage(null);
    if (targetLanguageId === handoff.sourceLanguageId) {
      onChangeTargetLanguage(
        handoff.sourceLanguageId === 'kiswahili' ? 'english' : 'kiswahili',
      );
    }
    onClearHandoff?.();
  }, [handoff, targetLanguageId, onChangeTargetLanguage, onClearHandoff]);

  const activeSourceId = manualSourceId ?? detection?.detectedLanguageId ?? null;
  const activeSourceLang = activeSourceId ? LANGUAGE_BY_ID[activeSourceId] : undefined;
  const targetLang = LANGUAGE_BY_ID[targetLanguageId];

  const pairEval = useMemo(
    () =>
      activeSourceId
        ? evaluateLanguagePair(activeSourceId, targetLanguageId, bridgeLanguageId)
        : null,
    [activeSourceId, targetLanguageId, bridgeLanguageId],
  );

  const swapAllowed = useMemo(
    () => canSwapPair(activeSourceId, targetLanguageId),
    [activeSourceId, targetLanguageId],
  );

  const uiSummary = getUiStateSummary({
    isOnline,
    inputLength: inputText.trim().length,
    maxLength: APP_CONFIG.maxInputLength,
    errorMessage,
    isUncertain: Boolean(detection?.isUncertain),
    mode: providerMode,
  });

  const handleClear = () => {
    setInputText('');
    setDetection(null);
    setTranslation(null);
    setErrorMessage(null);
    setCopied(false);
    setShowBridgeText(false);
  };

  const handleDetectOnly = async (): Promise<DetectionResult | null> => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setErrorMessage('Enter or paste some text before detecting the language.');
      return null;
    }
    if (trimmed.length > APP_CONFIG.maxInputLength) {
      setErrorMessage(
        `Text is longer than ${APP_CONFIG.maxInputLength} characters. Please shorten it first.`,
      );
      return null;
    }

    setErrorMessage(null);
    setIsDetecting(true);
    try {
      const result = await detectLanguageApi(trimmed);
      setDetection(result);
      return result;
    } catch (err) {
      setErrorMessage(
        err instanceof ApiRequestError
          ? err.message
          : 'Language detection could not be completed. Please try again.',
      );
      return null;
    } finally {
      setIsDetecting(false);
    }
  };

  const runTranslation = async (sourceId: string, chosenBridgeId: string) => {
    const evaluation = evaluateLanguagePair(sourceId, targetLanguageId, chosenBridgeId);
    if (!evaluation.supported) {
      setTranslation(null);
      setErrorMessage(evaluation.reason);
      return;
    }

    setErrorMessage(null);
    setIsTranslating(true);
    setCopied(false);
    try {
      const result = await translateTextApi({
        text: inputText.trim(),
        sourceLanguageId: sourceId,
        targetLanguageId,
        bridgeLanguageId: evaluation.recommendedBridgeId ?? chosenBridgeId,
      });
      setTranslation(result);
      setShowBridgeText(result.route === 'bridge' && Boolean(result.intermediateText));
    } catch (err) {
      setTranslation(null);
      setErrorMessage(
        err instanceof ApiRequestError
          ? err.message
          : 'Translation could not be completed. Please try again.',
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePrimaryTranslate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setErrorMessage('Enter or paste some text to translate.');
      return;
    }
    if (trimmed.length > APP_CONFIG.maxInputLength) {
      setErrorMessage(
        `Text exceeds the ${APP_CONFIG.maxInputLength}-character limit. Please shorten it first.`,
      );
      return;
    }
    if (!isOnline) {
      setErrorMessage('You are offline. Reconnect to translate text.');
      return;
    }

    let sourceToUse = manualSourceId ?? detection?.detectedLanguageId ?? null;

    // Auto-detect when user hasn't picked a source language manually
    if (!manualSourceId && !sourceToUse) {
      const detected = await handleDetectOnly();
      if (!detected) return;
      if (!detected.detectedLanguageId) {
        setTranslation(null);
        setErrorMessage(
          'Could not identify the language with enough confidence. Please select the source language manually above.',
        );
        return;
      }
      sourceToUse = detected.detectedLanguageId;
    }

    if (!sourceToUse) return;
    await runTranslation(sourceToUse, bridgeLanguageId);
  };

  const handleSwapLanguages = () => {
    if (!swapAllowed || !activeSourceId) return;
    const oldTarget = targetLanguageId;
    const oldSource = activeSourceId;
    setManualSourceId(oldTarget);
    onChangeTargetLanguage(oldSource);
    setDetection(null);
    if (translation?.available && translation.translatedText) {
      setInputText(translation.translatedText);
    }
    setTranslation(null);
    setErrorMessage(null);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!translation?.translatedText) return;
    try {
      await navigator.clipboard.writeText(translation.translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage('Could not copy automatically. Select and copy the translation text manually.');
    }
  };

  const handleSwitchBridge = async (nextBridgeId: string) => {
    setBridgeLanguageId(nextBridgeId);
    if (translation && activeSourceId && pairEval?.requiresBridge) {
      await runTranslation(activeSourceId, nextBridgeId);
    }
  };

  const handleTrySample = (sample: DemoSamplePhrase) => {
    const preferredOrder = [
      preferredLanguageId,
      'gikuyu',
      'dholuo',
      'kikamba',
      'somali',
      'kiswahili',
    ].filter(Boolean) as string[];
    const chosenId =
      preferredOrder.find((id) => Boolean(sample.forms[id])) ??
      Object.keys(sample.forms)[0];
    const phrase = sample.forms[chosenId];
    if (!phrase) return;

    setInputText(phrase);
    setManualSourceId(null);
    setDetection(null);
    setTranslation(null);
    setErrorMessage(null);
    // Pick a local target if sample is local so user sees bridge translation clearly
    if (chosenId === 'gikuyu' && targetLanguageId === 'gikuyu') {
      onChangeTargetLanguage('kiswahili');
    }
  };

  const confidencePercent = formatConfidencePercent(detection?.confidence ?? null);
  const busy = isDetecting || isTranslating;

  return (
    <div className="space-y-5">
      {/* Compact domain intro */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-[#17211E] dark:text-[#EDF2F0] sm:text-3xl">
            Translate across Kenyan languages
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD] sm:text-[15px]">
            Built for Kenya’s local languages, with Kiswahili and English available as bridge options.
          </p>
        </div>

        {/* User's own preferred language (never assumes one local language) */}
        <button
          type="button"
          onClick={() => setSelectorMode('preferred')}
          className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#DCE0DA] bg-white px-3.5 py-2 text-xs font-medium text-[#2A3531] transition-colors hover:border-[#146B4F]/50 hover:bg-[#F5F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2B3733] dark:bg-[#161D1B] dark:text-[#DCE5E1] dark:hover:border-[#34B88A]/50"
        >
          <span className="text-[#636F6B] dark:text-[#8E9B96]">My language:</span>
          <span className="font-semibold text-[#146B4F] dark:text-[#34B88A]">
            {preferredLanguageId
              ? LANGUAGE_BY_ID[preferredLanguageId]?.displayName ?? 'Select'
              : 'Not set'}
          </span>
        </button>
      </div>

      {!isOnline && (
        <OfflineBanner
          onOpenLanguages={onOpenLanguages}
          onOpenPhrasebook={onOpenPhrasebook}
        />
      )}

      {providerMode === 'demo' && (
        <div
          role="note"
          className="rounded-2xl border border-[#E6CE9E] bg-[#FDF7ED] p-4 text-sm text-[#6B3F0B] dark:border-[#533D1B] dark:bg-[#221B11] dark:text-[#F0C98E]"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="leading-snug">
                <strong className="font-semibold">Demo mode active.</strong> No live translation credentials are set on the server. Sample greetings below preview the real flow; custom text is never fabricated.
              </p>
            </div>
            {demoSamplePhrases.length > 0 && (
              <div className="flex flex-wrap gap-1.5 sm:shrink-0">
                {demoSamplePhrases.slice(0, 3).map((sample, idx) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleTrySample(sample)}
                    className="min-h-[36px] whitespace-nowrap rounded-lg border border-[#D9B675] bg-white px-2.5 py-1 text-xs font-medium text-[#6B3F0B] transition-colors hover:bg-[#FAF0DD] dark:border-[#6A4E22] dark:bg-[#17120B] dark:text-[#F0C98E] dark:hover:bg-[#2C2315]"
                  >
                    Sample {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main 2-column balanced translation workspace */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
        {/* Source Panel */}
        <section
          aria-label="Source text"
          className="flex flex-col rounded-2xl border border-[#E2E5DF] bg-white shadow-xs dark:border-[#26312E] dark:bg-[#161D1B]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#ECEEE9] px-4 py-3 dark:border-[#232D2A]">
            <button
              type="button"
              onClick={() => setSelectorMode('source')}
              className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 py-2 text-left transition-colors hover:border-[#146B4F]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#111715] dark:hover:border-[#34B88A]/60"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#5D6965] dark:text-[#8E9B96]">
                  From
                </p>
                <p className="truncate font-display text-sm font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                  {manualSourceId
                    ? LANGUAGE_BY_ID[manualSourceId]?.displayName ?? manualSourceId
                    : detection?.detectedLanguageName
                      ? `${detection.detectedLanguageName} (detected)`
                      : 'Auto-detect Kenyan language'}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#5D6965] dark:text-[#8E9B96]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleSwapLanguages}
              disabled={!swapAllowed}
              aria-label={
                swapAllowed
                  ? 'Swap source and target languages'
                  : 'Swap unavailable until both languages are supported and different'
              }
              title={
                swapAllowed
                  ? 'Swap languages'
                  : 'Select two different supported languages to swap'
              }
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#DCE0DA] bg-white text-[#2C3733] transition-colors hover:border-[#146B4F]/60 hover:bg-[#F3F6F4] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#1A2220] dark:text-[#C5D1CD] dark:hover:border-[#34B88A]/60"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <label htmlFor="lughalink-source-input" className="sr-only">
              Text to detect or translate
            </label>
            <textarea
              id="lughalink-source-input"
              value={inputText}
              onChange={(e) => {
                const next = e.target.value;
                setInputText(next);
                if (errorMessage) setErrorMessage(null);
                if (!next.trim()) {
                  setDetection(null);
                  setTranslation(null);
                }
              }}
              placeholder="Type or paste text in a Kenyan language, Kiswahili, or English…"
              rows={5}
              className="min-h-[156px] w-full flex-1 resize-none bg-transparent text-base leading-relaxed text-[#17211E] placeholder:text-[#7B8682] focus:outline-none dark:text-[#EDF2F0] dark:placeholder:text-[#75827D]"
            />

            {/* Long text notice */}
            {uiSummary.lengthState === 'long' && (
              <p className="mt-2 text-xs text-[#9A5B13] dark:text-[#E5B06B]">
                Long text may take a moment and can lower accuracy for some local languages.
              </p>
            )}
            {uiSummary.lengthState === 'too_long' && (
              <p className="mt-2 text-xs font-medium text-[#B42318] dark:text-[#F97066]">
                Text exceeds the {APP_CONFIG.maxInputLength}-character limit. Please shorten it before translating.
              </p>
            )}

            {/* Utility row */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEEE9] pt-3 dark:border-[#232D2A]">
              <div className="flex items-center gap-3">
                <span
                  className={`font-mono text-xs tabular-nums ${
                    uiSummary.lengthState === 'too_long'
                      ? 'font-medium text-[#B42318] dark:text-[#F97066]'
                      : 'text-[#626E6A] dark:text-[#8E9B96]'
                  }`}
                >
                  {inputText.length} / {APP_CONFIG.maxInputLength}
                </span>
                {inputText && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#525E5A] transition-colors hover:bg-[#F2F4F1] hover:text-[#17211E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:text-[#98A6A1] dark:hover:bg-[#222C29] dark:hover:text-[#EDF2F0]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!uiSummary.canSubmit || busy}
                  onClick={() => {
                    setManualSourceId(null);
                    void handleDetectOnly();
                  }}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DCE0DA] bg-white px-4 py-2 text-sm font-medium text-[#212C29] transition-colors hover:bg-[#F4F6F3] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#1B2421] dark:text-[#E1E9E6] dark:hover:bg-[#24302C]"
                >
                  {isDetecting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Detect
                </button>
                <button
                  type="button"
                  disabled={!uiSummary.canSubmit || busy}
                  onClick={() => void handlePrimaryTranslate()}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#146B4F] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F553E] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:bg-[#34B88A] dark:text-[#081C15] dark:hover:bg-[#49C89B]"
                >
                  {isTranslating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Translate
                </button>
              </div>
            </div>
          </div>

          {/* Detection result strip (only when present or manually overridden) */}
          {(detection || manualSourceId) && (
            <div
              aria-live="polite"
              className="border-t border-[#ECEEE9] bg-[#F8F9F7] px-4 py-3 text-sm dark:border-[#232D2A] dark:bg-[#121816]"
            >
              {manualSourceId ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#43504C] dark:text-[#A4B2AD]">
                    Source set manually to{' '}
                    <strong className="font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                      {LANGUAGE_BY_ID[manualSourceId]?.displayName ?? manualSourceId}
                    </strong>
                    {LANGUAGE_BY_ID[manualSourceId]?.languageCode && (
                      <span className="font-mono text-[#626E6A] dark:text-[#8E9B96]">
                        {' '}· {LANGUAGE_BY_ID[manualSourceId]?.languageCode}
                      </span>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setManualSourceId(null);
                      setTranslation(null);
                    }}
                    className="text-xs font-medium text-[#146B4F] underline-offset-2 hover:underline dark:text-[#34B88A]"
                  >
                    Use auto-detect
                  </button>
                </div>
              ) : detection ? (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 text-xs sm:text-sm">
                      <span className="text-[#596561] dark:text-[#98A6A1]">Detected:</span>
                      <span className="font-display font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                        {detection.detectedLanguageName ?? 'Uncertain'}
                      </span>
                      {detection.languageCode && (
                        <span className="font-mono text-xs text-[#626E6A] dark:text-[#8E9B96]">
                          · {detection.languageCode}
                        </span>
                      )}
                      {confidencePercent && (
                        <span className="font-mono text-xs tabular-nums text-[#525E5A] dark:text-[#98A6A1]">
                          · {confidencePercent}{' '}
                          {detection.confidenceSource === 'model_estimate'
                            ? 'model estimate'
                            : ''}
                        </span>
                      )}
                      {detection.supportStatus && (
                        <span className="text-xs text-[#626E6A] dark:text-[#8E9B96]">
                          · {getSupportStatusLabel(detection.supportStatus)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectorMode('source')}
                      className="text-xs font-medium text-[#146B4F] underline-offset-2 hover:underline dark:text-[#34B88A]"
                    >
                      Change
                    </button>
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      detection.isUncertain
                        ? 'text-[#9A5B13] dark:text-[#E5B06B]'
                        : 'text-[#596561] dark:text-[#98A6A1]'
                    }`}
                  >
                    {detection.note}
                  </p>
                  {detection.alternatives.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-xs text-[#626E6A] dark:text-[#8E9B96]">
                        Or select:
                      </span>
                      {detection.alternatives.map((alt) => (
                        <button
                          key={alt.languageId}
                          type="button"
                          onClick={() => {
                            setManualSourceId(alt.languageId);
                            setTranslation(null);
                          }}
                          className="min-h-[32px] rounded-lg border border-[#DCE0DA] bg-white px-2.5 py-1 text-xs font-medium text-[#2A3531] transition-colors hover:border-[#146B4F]/60 dark:border-[#2C3834] dark:bg-[#19221F] dark:text-[#D1DDD8]"
                        >
                          {alt.displayName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* Target / Output Panel */}
        <section
          aria-label="Translation output"
          className="flex flex-col rounded-2xl border border-[#E2E5DF] bg-white shadow-xs dark:border-[#26312E] dark:bg-[#161D1B]"
        >
          <div className="space-y-2.5 border-b border-[#ECEEE9] px-4 py-3 dark:border-[#232D2A]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectorMode('target')}
                className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 py-2 text-left transition-colors hover:border-[#146B4F]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#111715] dark:hover:border-[#34B88A]/60"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#5D6965] dark:text-[#8E9B96]">
                    To
                  </p>
                  <p className="truncate font-display text-sm font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                    {targetLang?.displayName ?? targetLanguageId}
                    {targetLang?.languageCode && (
                      <span className="ml-1.5 font-mono text-xs font-normal text-[#626E6A] dark:text-[#8E9B96]">
                        {targetLang.languageCode}
                      </span>
                    )}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#5D6965] dark:text-[#8E9B96]" aria-hidden="true" />
              </button>
            </div>

            {/* Quick-access bridge buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-[#626E6A] dark:text-[#8E9B96]">
                Bridge:
              </span>
              {BRIDGE_LANGUAGES.map((bridge) => {
                const isActiveTarget = targetLanguageId === bridge.id;
                return (
                  <button
                    key={bridge.id}
                    type="button"
                    onClick={() => {
                      onChangeTargetLanguage(bridge.id);
                      setTranslation(null);
                      setErrorMessage(null);
                    }}
                    className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] ${
                      isActiveTarget
                        ? 'bg-[#146B4F] text-white dark:bg-[#34B88A] dark:text-[#081C15]'
                        : 'bg-[#F2F4F1] text-[#35403C] hover:bg-[#E5E9E4] dark:bg-[#202926] dark:text-[#BAC7C2] dark:hover:bg-[#2B3733]'
                    }`}
                  >
                    {bridge.displayName}
                  </button>
                );
              })}
              {preferredLanguageId && preferredLanguageId !== targetLanguageId && (
                <button
                  type="button"
                  onClick={() => {
                    const pref = LANGUAGE_BY_ID[preferredLanguageId];
                    if (!pref?.translationSupported) return;
                    onChangeTargetLanguage(pref.id);
                    setTranslation(null);
                    setErrorMessage(null);
                  }}
                  disabled={!LANGUAGE_BY_ID[preferredLanguageId]?.translationSupported}
                  className="min-h-[36px] whitespace-nowrap rounded-lg bg-[#EDF5F1] px-3 py-1 text-xs font-medium text-[#0E4A36] transition-colors hover:bg-[#DDECE4] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#162D25] dark:text-[#7AD9B6]"
                >
                  {LANGUAGE_BY_ID[preferredLanguageId]?.displayName}
                </button>
              )}
            </div>
          </div>

          {/* Translation Output Body */}
          <div className="flex flex-1 flex-col justify-between p-4" aria-live="polite">
            <div className="space-y-4">
              {/* Honest pair route preview before or after translation */}
              {pairEval && activeSourceLang && targetLang && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#54605C] dark:text-[#9AA8A3]">
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <span>Route:</span>
                    <strong className="font-medium text-[#17211E] dark:text-[#EDF2F0]">
                      {formatPairLabel(
                        activeSourceLang.displayName,
                        targetLang.displayName,
                        pairEval.requiresBridge
                          ? LANGUAGE_BY_ID[pairEval.recommendedBridgeId ?? bridgeLanguageId]
                              ?.displayName
                          : null,
                      )}
                    </strong>
                  </span>
                  {pairEval.requiresBridge && (
                    <div className="flex items-center gap-1">
                      <span>via</span>
                      {BRIDGE_LANGUAGES.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => void handleSwitchBridge(b.id)}
                          className={`min-h-[30px] rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                            bridgeLanguageId === b.id
                              ? 'bg-[#EDF5F1] text-[#0E4A36] dark:bg-[#162D25] dark:text-[#7AD9B6]'
                              : 'text-[#5A6662] underline-offset-2 hover:underline dark:text-[#98A6A1]'
                          }`}
                        >
                          {b.displayName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Error banner */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#F2C6C2] bg-[#FEF3F2] p-3.5 text-sm text-[#912018] dark:border-[#5C2925] dark:bg-[#261413] dark:text-[#FDA29B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p className="leading-snug">{errorMessage}</p>
                </div>
              )}

              {/* Main state display */}
              {isTranslating ? (
                <div className="flex min-h-[128px] items-center justify-center gap-2.5 text-sm text-[#54605C] dark:text-[#9AA8A3]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#146B4F] dark:text-[#34B88A]" aria-hidden="true" />
                  <span>
                    {pairEval?.requiresBridge
                      ? `Translating via ${LANGUAGE_BY_ID[bridgeLanguageId]?.displayName ?? 'bridge'}…`
                      : 'Translating…'}
                  </span>
                </div>
              ) : translation ? (
                translation.available && translation.translatedText ? (
                  <div className="space-y-4">
                    <div>
                      <p className="font-display text-xl font-semibold leading-relaxed text-[#17211E] dark:text-[#EDF2F0] sm:text-[22px]">
                        {translation.translatedText}
                      </p>
                      <p className="mt-2 text-xs text-[#596561] dark:text-[#98A6A1]">
                        {translation.pairLabel} ·{' '}
                        {translation.mode === 'demo' ? 'Demo sample' : translation.route === 'bridge' ? 'Bridge translation' : 'Direct translation'}
                      </p>
                    </div>

                    {/* Transparent intermediate bridge text */}
                    {translation.route === 'bridge' && translation.intermediateText && (
                      <div className="rounded-xl border border-[#E5E8E2] bg-[#F8F9F7] dark:border-[#25302D] dark:bg-[#121816]">
                        <button
                          type="button"
                          onClick={() => setShowBridgeText((v) => !v)}
                          className="flex min-h-[42px] w-full items-center justify-between px-3.5 py-2 text-left text-xs font-medium text-[#3B4743] dark:text-[#B5C3BE]"
                        >
                          <span>
                            Intermediate {translation.bridgeLanguageName} step
                          </span>
                          {showBridgeText ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                        {showBridgeText && (
                          <div className="border-t border-[#E5E8E2] px-3.5 py-2.5 text-sm text-[#2E3A36] dark:border-[#25302D] dark:text-[#D1DDD8]">
                            {translation.intermediateText}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Honest caveats */}
                    <p className="text-xs leading-relaxed text-[#596561] dark:text-[#98A6A1]">
                      {translation.note}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-xl border border-[#E6CE9E] bg-[#FDF7ED] p-4 text-sm text-[#6B3F0B] dark:border-[#533D1B] dark:bg-[#221B11] dark:text-[#F0C98E]">
                    <p className="font-medium">No translation returned for this input</p>
                    <p className="leading-relaxed text-[#7C4C13] dark:text-[#DFB675]">
                      {translation.note}
                    </p>
                  </div>
                )
              ) : (
                <div className="flex min-h-[128px] flex-col justify-center space-y-2 py-4">
                  <p className="text-sm text-[#5D6965] dark:text-[#92A09B]">
                    Your translation and route details will appear here.
                  </p>
                  {targetLang?.status === 'limited' && (
                    <p className="text-xs leading-relaxed text-[#9A5B13] dark:text-[#E5B06B]">
                      {targetLang.displayName}: {targetLang.statusNote}
                    </p>
                  )}
                  {pairEval && !pairEval.supported && activeSourceLang && (
                    <p className="text-xs leading-relaxed text-[#9A5B13] dark:text-[#E5B06B]">
                      {pairEval.reason}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Bottom action row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEEE9] pt-3 dark:border-[#232D2A]">
              <button
                type="button"
                onClick={() =>
                  onSuggestIssue({
                    category: detection?.isUncertain ? 'wrong_detection' : 'incorrect_translation',
                    languageName: targetLang?.displayName ?? '',
                    sourceLanguageId: activeSourceId ?? undefined,
                    targetLanguageId,
                  })
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#54605C] underline-offset-2 transition-colors hover:text-[#146B4F] hover:underline dark:text-[#98A6A1] dark:hover:text-[#34B88A]"
              >
                Suggest correction
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={!translation?.available || !translation.translatedText}
                onClick={() => void handleCopy()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DCE0DA] bg-white px-4 py-2 text-sm font-medium text-[#212C29] transition-colors hover:bg-[#F4F6F3] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#1B2421] dark:text-[#E1E9E6] dark:hover:bg-[#24302C]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#146B4F] dark:text-[#34B88A]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy translation
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Quiet privacy & provider transparency footnote */}
      <p className="text-xs leading-relaxed text-[#636F6B] dark:text-[#8E9B96]">
        {APP_CONFIG.privacyNotice} Active mode: <strong className="font-medium text-[#2E3A36] dark:text-[#C5D1CD]">{providerMode === 'demo' ? 'Demo (sample phrases only)' : providerLabel}</strong>.
      </p>

      {/* Selector sheets */}
      <LanguageSelectorSheet
        open={selectorMode === 'source'}
        title="Choose source language"
        selectedId={manualSourceId}
        includeAutoDetect
        excludeId={targetLanguageId}
        preferredLanguageId={preferredLanguageId}
        onSelect={(id) => {
          setManualSourceId(id);
          setTranslation(null);
          setErrorMessage(null);
        }}
        onSuggestMissing={(missingName) =>
          onSuggestIssue({ category: 'missing_language', languageName: missingName })
        }
        onClose={() => setSelectorMode(null)}
      />

      <LanguageSelectorSheet
        open={selectorMode === 'target'}
        title="Choose target language"
        selectedId={targetLanguageId}
        excludeId={activeSourceId}
        preferredLanguageId={preferredLanguageId}
        onSelect={(id) => {
          if (!id) return;
          onChangeTargetLanguage(id);
          setTranslation(null);
          setErrorMessage(null);
        }}
        onSuggestMissing={(missingName) =>
          onSuggestIssue({ category: 'missing_language', languageName: missingName })
        }
        onClose={() => setSelectorMode(null)}
      />

      <LanguageSelectorSheet
        open={selectorMode === 'preferred'}
        title="Choose your preferred language"
        selectedId={preferredLanguageId}
        allowUnsupportedSelection
        preferredLanguageId={preferredLanguageId}
        onSelect={(id) => onChangePreferredLanguage(id)}
        onSuggestMissing={(missingName) =>
          onSuggestIssue({ category: 'missing_language', languageName: missingName })
        }
        onClose={() => setSelectorMode(null)}
      />
    </div>
  );
}
