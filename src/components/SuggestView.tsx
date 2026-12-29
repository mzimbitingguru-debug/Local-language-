import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Copy, Download, Loader2 } from 'lucide-react';
import { APP_CONFIG } from '../config/app.ts';
import { KENYAN_LANGUAGES, LANGUAGE_BY_ID } from '../data/kenyanLanguages.ts';
import { ApiRequestError, submitSuggestionApi } from '../lib/apiClient.ts';
import type { SuggestionCategory, SuggestionReceipt } from '../types/translation.ts';

export interface SuggestionPrefill {
  category?: SuggestionCategory;
  languageName?: string;
  sourceLanguageId?: string;
  targetLanguageId?: string;
}

interface SuggestViewProps {
  prefill?: SuggestionPrefill | null;
  onClearPrefill?: () => void;
}

const CATEGORIES: Array<{ value: SuggestionCategory; label: string; hint: string }> = [
  {
    value: 'missing_language',
    label: 'Missing Kenyan language',
    hint: 'Request a language spoken in Kenya that is not yet listed.',
  },
  {
    value: 'language_name_update',
    label: 'Language name or spelling update',
    hint: 'Suggest a preferred community self-name or alternative spelling.',
  },
  {
    value: 'incorrect_translation',
    label: 'Translation correction',
    hint: 'Explain a phrasing or accuracy issue without sharing personal details.',
  },
  {
    value: 'wrong_detection',
    label: 'Detection correction',
    hint: 'Flag a language that was confused with a closely related language.',
  },
  {
    value: 'other',
    label: 'Other suggestion',
    hint: 'Share general feedback about LughaLink Kenya.',
  },
];

export function SuggestView({ prefill, onClearPrefill }: SuggestViewProps) {
  const [category, setCategory] = useState<SuggestionCategory>(
    prefill?.category ?? 'missing_language',
  );
  const [languageName, setLanguageName] = useState(prefill?.languageName ?? '');
  const [alternativeName, setAlternativeName] = useState('');
  const [sourceLanguageId, setSourceLanguageId] = useState(
    prefill?.sourceLanguageId ?? '',
  );
  const [targetLanguageId, setTargetLanguageId] = useState(
    prefill?.targetLanguageId ?? '',
  );
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SuggestionReceipt | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.category) setCategory(prefill.category);
    if (prefill.languageName !== undefined) setLanguageName(prefill.languageName);
    if (prefill.sourceLanguageId !== undefined) setSourceLanguageId(prefill.sourceLanguageId);
    if (prefill.targetLanguageId !== undefined) setTargetLanguageId(prefill.targetLanguageId);
    setReceipt(null);
    setErrorMessage(null);
  }, [prefill]);

  const buildReportText = () => {
    const srcName = sourceLanguageId
      ? LANGUAGE_BY_ID[sourceLanguageId]?.displayName ?? sourceLanguageId
      : 'Not specified';
    const tgtName = targetLanguageId
      ? LANGUAGE_BY_ID[targetLanguageId]?.displayName ?? targetLanguageId
      : 'Not specified';
    return JSON.stringify(
      {
        app: APP_CONFIG.name,
        category,
        languageName: languageName.trim(),
        alternativeName: alternativeName.trim() || undefined,
        sourceLanguage: sourceLanguageId ? srcName : undefined,
        targetLanguage: targetLanguageId ? tgtName : undefined,
        description: description.trim(),
        submittedAt: new Date().toISOString(),
        containsPersonalInfo: false,
      },
      null,
      2,
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setReceipt(null);

    if (languageName.trim().length < 2) {
      setErrorMessage('Please enter the name of the language (at least 2 characters).');
      return;
    }
    if (description.trim().length < 8) {
      setErrorMessage('Please write a brief note (at least 8 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitSuggestionApi({
        category,
        languageName: languageName.trim(),
        alternativeName: alternativeName.trim() || undefined,
        sourceLanguageId: sourceLanguageId || undefined,
        targetLanguageId: targetLanguageId || undefined,
        description: description.trim(),
      });
      setReceipt(res);
      onClearPrefill?.();
    } catch (err) {
      setErrorMessage(
        err instanceof ApiRequestError
          ? err.message
          : 'Could not submit your suggestion right now. You can copy or download the report instead.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildReportText());
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setErrorMessage('Unable to copy automatically. Try downloading the file instead.');
    }
  };

  const handleDownloadReport = () => {
    const blob = new Blob([buildReportText()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lughalink-suggestion-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const activeCategoryMeta = CATEGORIES.find((c) => c.value === category);
  const showPairFields =
    category === 'incorrect_translation' || category === 'wrong_detection';

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-[#17211E] dark:text-[#EDF2F0] sm:text-3xl">
          Suggest a language or correction
        </h1>
        <p className="text-sm leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
          {APP_CONFIG.feedbackStorageNotice}
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-5 rounded-2xl border border-[#E2E5DF] bg-white p-5 dark:border-[#26312E] dark:bg-[#161D1B] sm:p-6"
      >
        <div className="space-y-2">
          <label
            htmlFor="suggest-category"
            className="block text-sm font-medium text-[#1F2B27] dark:text-[#E1E9E6]"
          >
            What would you like to share?
          </label>
          <select
            id="suggest-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as SuggestionCategory)}
            className="min-h-[48px] w-full rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 text-sm text-[#17211E] focus:border-[#146B4F] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B4F]/25 dark:border-[#2C3834] dark:bg-[#101614] dark:text-[#EDF2F0] dark:focus:border-[#34B88A]"
          >
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          {activeCategoryMeta && (
            <p className="text-xs text-[#626E6A] dark:text-[#8E9B96]">
              {activeCategoryMeta.hint}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="suggest-language-name"
              className="block text-sm font-medium text-[#1F2B27] dark:text-[#E1E9E6]"
            >
              Language name
            </label>
            <input
              id="suggest-language-name"
              type="text"
              required
              maxLength={80}
              value={languageName}
              onChange={(e) => setLanguageName(e.target.value)}
              placeholder="e.g. Lubukusu, Olunyore, Orma"
              className="min-h-[48px] w-full rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 text-sm text-[#17211E] placeholder:text-[#7B8682] focus:border-[#146B4F] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B4F]/25 dark:border-[#2C3834] dark:bg-[#101614] dark:text-[#EDF2F0] dark:placeholder:text-[#75827D] dark:focus:border-[#34B88A]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="suggest-alt-name"
              className="block text-sm font-medium text-[#1F2B27] dark:text-[#E1E9E6]"
            >
              Other name / self-name (optional)
            </label>
            <input
              id="suggest-alt-name"
              type="text"
              maxLength={120}
              value={alternativeName}
              onChange={(e) => setAlternativeName(e.target.value)}
              placeholder="Alternative spelling if helpful"
              className="min-h-[48px] w-full rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 text-sm text-[#17211E] placeholder:text-[#7B8682] focus:border-[#146B4F] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B4F]/25 dark:border-[#2C3834] dark:bg-[#101614] dark:text-[#EDF2F0] dark:placeholder:text-[#75827D] dark:focus:border-[#34B88A]"
            />
          </div>
        </div>

        {showPairFields && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="suggest-source"
                className="block text-sm font-medium text-[#1F2B27] dark:text-[#E1E9E6]"
              >
                Source language (optional)
              </label>
              <select
                id="suggest-source"
                value={sourceLanguageId}
                onChange={(e) => setSourceLanguageId(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 text-sm text-[#17211E] focus:border-[#146B4F] focus:outline-none dark:border-[#2C3834] dark:bg-[#101614] dark:text-[#EDF2F0]"
              >
                <option value="">Not specified</option>
                {KENYAN_LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.displayName}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="suggest-target"
                className="block text-sm font-medium text-[#1F2B27] dark:text-[#E1E9E6]"
              >
                Target language (optional)
              </label>
              <select
                id="suggest-target"
                value={targetLanguageId}
                onChange={(e) => setTargetLanguageId(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 text-sm text-[#17211E] focus:border-[#146B4F] focus:outline-none dark:border-[#2C3834] dark:bg-[#101614] dark:text-[#EDF2F0]"
              >
                <option value="">Not specified</option>
                {KENYAN_LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="suggest-description"
              className="block text-sm font-medium text-[#1F2B27] dark:text-[#E1E9E6]"
            >
              Details
            </label>
            <span className="font-mono text-xs tabular-nums text-[#626E6A] dark:text-[#8E9B96]">
              {description.length} / 1000
            </span>
          </div>
          <textarea
            id="suggest-description"
            required
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the missing language, preferred spelling, or correction. Please avoid adding phone numbers, emails, or names."
            className="w-full rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-3.5 py-3 text-sm leading-relaxed text-[#17211E] placeholder:text-[#7B8682] focus:border-[#146B4F] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B4F]/25 dark:border-[#2C3834] dark:bg-[#101614] dark:text-[#EDF2F0] dark:placeholder:text-[#75827D] dark:focus:border-[#34B88A]"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#F2C6C2] bg-[#FEF3F2] p-3.5 text-sm text-[#912018] dark:border-[#5C2925] dark:bg-[#261413] dark:text-[#FDA29B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{errorMessage}</p>
          </div>
        )}

        {receipt && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-xl border border-[#A8D5C4] bg-[#EDF5F1] p-3.5 text-sm text-[#0E4A36] dark:border-[#245A47] dark:bg-[#132821] dark:text-[#8BE0C0]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium">{receipt.message}</p>
              <p className="font-mono text-xs opacity-85">Reference: {receipt.id}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!languageName.trim() || !description.trim()}
              onClick={() => void handleCopyReport()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCE0DA] px-3.5 py-2 text-xs font-medium text-[#36423E] transition-colors hover:bg-[#F3F5F2] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#2C3834] dark:text-[#B8C5C0] dark:hover:bg-[#202926]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copiedSummary ? 'Copied JSON' : 'Copy report'}
            </button>
            <button
              type="button"
              disabled={!languageName.trim() || !description.trim()}
              onClick={handleDownloadReport}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCE0DA] px-3.5 py-2 text-xs font-medium text-[#36423E] transition-colors hover:bg-[#F3F5F2] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#2C3834] dark:text-[#B8C5C0] dark:hover:bg-[#202926]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download JSON
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#146B4F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F553E] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:bg-[#34B88A] dark:text-[#081C15] dark:hover:bg-[#49C89B]"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Submit suggestion
          </button>
        </div>
      </form>

      <p className="text-xs leading-relaxed text-[#626E6A] dark:text-[#8E9B96]">
        No account, name, email, or phone number is requested. Download or copy your JSON report if you would like to keep a record or open an issue with the project maintainers.
      </p>
    </div>
  );
}
