import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Search, WifiOff } from 'lucide-react';
import { LANGUAGE_BY_ID } from '../data/kenyanLanguages.ts';
import {
  CULTURAL_GLOSSARY,
  PHRASE_CATEGORY_LABELS,
  PHRASEBOOK_ENTRIES,
  type PhraseCategory,
} from '../data/phrasebook.ts';
import {
  filterGlossaryEntries,
  filterPhrasebookEntries,
  getPhrasebookLanguageIds,
  getVerificationLabel,
} from '../lib/phrasebookUtils.ts';

type PhrasebookSubTab = 'phrases' | 'glossary';

interface PhrasebookViewProps {
  isOnline: boolean;
  preferredLanguageId: string | null;
  onSendToTranslator: (payload: { text: string; sourceLanguageId: string }) => void;
  onSuggestUpdate: (context: {
    category: 'missing_language' | 'language_name_update' | 'other';
    languageName: string;
    sourceLanguageId?: string;
  }) => void;
}

const CATEGORY_OPTIONS: Array<{ value: PhraseCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All topics' },
  { value: 'greetings', label: PHRASE_CATEGORY_LABELS.greetings },
  { value: 'politeness', label: PHRASE_CATEGORY_LABELS.politeness },
  { value: 'everyday', label: PHRASE_CATEGORY_LABELS.everyday },
  { value: 'community', label: PHRASE_CATEGORY_LABELS.community },
];

export function PhrasebookView({
  isOnline,
  preferredLanguageId,
  onSendToTranslator,
  onSuggestUpdate,
}: PhrasebookViewProps) {
  const [subTab, setSubTab] = useState<PhrasebookSubTab>('phrases');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PhraseCategory | 'all'>('all');
  const [selectedLanguageId, setSelectedLanguageId] = useState<string | 'all'>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const availableLanguageIds = useMemo(() => {
    const ids =
      subTab === 'phrases'
        ? getPhrasebookLanguageIds()
        : CULTURAL_GLOSSARY.map((g) => g.languageId);

    return [...ids].sort((a, b) => {
      if (preferredLanguageId) {
        if (a === preferredLanguageId) return -1;
        if (b === preferredLanguageId) return 1;
      }
      const langA = LANGUAGE_BY_ID[a];
      const langB = LANGUAGE_BY_ID[b];
      if (langA?.isBridge && !langB?.isBridge) return -1;
      if (!langA?.isBridge && langB?.isBridge) return 1;
      return (langA?.displayName ?? a).localeCompare(langB?.displayName ?? b);
    });
  }, [subTab, preferredLanguageId]);

  const filteredPhrases = useMemo(
    () =>
      filterPhrasebookEntries({
        query,
        category,
        languageId:
          selectedLanguageId !== 'all' && availableLanguageIds.includes(selectedLanguageId)
            ? selectedLanguageId
            : 'all',
        entries: PHRASEBOOK_ENTRIES,
      }),
    [query, category, selectedLanguageId, availableLanguageIds],
  );

  const filteredGlossary = useMemo(
    () =>
      filterGlossaryEntries({
        query,
        languageId:
          selectedLanguageId !== 'all' && availableLanguageIds.includes(selectedLanguageId)
            ? selectedLanguageId
            : 'all',
        entries: CULTURAL_GLOSSARY,
      }),
    [query, selectedLanguageId, availableLanguageIds],
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-[#17211E] dark:text-[#EDF2F0] sm:text-3xl">
            Offline phrasebook & cultural glossary
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
            Everyday greetings, respectful expressions, and community context notes bundled directly on your device so they work without an internet connection.
          </p>
        </div>

        {/* Sub-view segmented toggle */}
        <div
          className="inline-flex w-full shrink-0 rounded-xl bg-[#ECEEE9] p-1 dark:bg-[#1B2421] sm:w-auto"
          role="tablist"
          aria-label="Phrasebook sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'phrases'}
            onClick={() => setSubTab('phrases')}
            className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] sm:flex-none ${
              subTab === 'phrases'
                ? 'bg-white text-[#17211E] shadow-xs dark:bg-[#101614] dark:text-[#EDF2F0]'
                : 'text-[#4F5B57] hover:text-[#17211E] dark:text-[#98A6A1] dark:hover:text-[#EDF2F0]'
            }`}
          >
            Phrases ({PHRASEBOOK_ENTRIES.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'glossary'}
            onClick={() => setSubTab('glossary')}
            className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] sm:flex-none ${
              subTab === 'glossary'
                ? 'bg-white text-[#17211E] shadow-xs dark:bg-[#101614] dark:text-[#EDF2F0]'
                : 'text-[#4F5B57] hover:text-[#17211E] dark:text-[#98A6A1] dark:hover:text-[#EDF2F0]'
            }`}
          >
            Cultural glossary ({CULTURAL_GLOSSARY.length})
          </button>
        </div>
      </div>

      {!isOnline && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-[#DCE0DA] bg-white px-4 py-3 text-xs text-[#3C4844] dark:border-[#26312E] dark:bg-[#161D1B] dark:text-[#B8C5C0]"
        >
          <WifiOff className="h-4 w-4 shrink-0 text-[#146B4F] dark:text-[#34B88A]" aria-hidden="true" />
          <span>Offline mode: all phrases and cultural context notes below remain fully available.</span>
        </div>
      )}

      {/* Search + filter bar */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6A7571] dark:text-[#8E9B96]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                subTab === 'phrases'
                  ? 'Search phrases, English, Kiswahili, or language'
                  : 'Search cultural notes, greetings, or terms'
              }
              aria-label="Search phrasebook and glossary"
              className="min-h-[46px] w-full rounded-xl border border-[#DCE0DA] bg-white pl-10 pr-4 text-sm text-[#17211E] placeholder:text-[#737E7A] focus:border-[#146B4F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B4F]/25 dark:border-[#2B3733] dark:bg-[#161D1B] dark:text-[#EDF2F0] dark:placeholder:text-[#7F8C87] dark:focus:border-[#34B88A]"
            />
          </div>

          {subTab === 'phrases' && (
            <div
              className="flex gap-1.5 overflow-x-auto pb-0.5"
              role="tablist"
              aria-label="Filter phrases by topic"
            >
              {CATEGORY_OPTIONS.map((opt) => {
                const active = category === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(opt.value)}
                    className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] ${
                      active
                        ? 'bg-[#146B4F] text-white dark:bg-[#34B88A] dark:text-[#081C15]'
                        : 'bg-[#EEF0EC] text-[#3B4743] hover:bg-[#E2E5DF] dark:bg-[#1F2926] dark:text-[#B8C5C0] dark:hover:bg-[#293531]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Language filter strip */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          aria-label="Filter by language"
        >
          <button
            type="button"
            onClick={() => setSelectedLanguageId('all')}
            className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] ${
              selectedLanguageId === 'all'
                ? 'border-[#146B4F] bg-[#EDF5F1] text-[#0E4A36] dark:border-[#34B88A] dark:bg-[#162D25] dark:text-[#7AD9B6]'
                : 'border-[#DCE0DA] bg-white text-[#3F4A46] hover:bg-[#F3F5F2] dark:border-[#2C3834] dark:bg-[#161D1B] dark:text-[#BAC7C2] dark:hover:bg-[#202926]'
            }`}
          >
            All languages
          </button>
          {availableLanguageIds.map((langId) => {
            const lang = LANGUAGE_BY_ID[langId];
            const active = selectedLanguageId === langId;
            return (
              <button
                key={langId}
                type="button"
                onClick={() => setSelectedLanguageId(langId)}
                className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] ${
                  active
                    ? 'border-[#146B4F] bg-[#EDF5F1] text-[#0E4A36] dark:border-[#34B88A] dark:bg-[#162D25] dark:text-[#7AD9B6]'
                    : 'border-[#DCE0DA] bg-white text-[#3F4A46] hover:bg-[#F3F5F2] dark:border-[#2C3834] dark:bg-[#161D1B] dark:text-[#BAC7C2] dark:hover:bg-[#202926]'
                }`}
              >
                {lang?.displayName ?? langId}
                {preferredLanguageId === langId ? ' (mine)' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Phrases content */}
      {subTab === 'phrases' ? (
        <div className="space-y-5">
          {filteredPhrases.length > 0 ? (
            filteredPhrases.map((entry) => (
              <section
                key={entry.id}
                className="overflow-hidden rounded-2xl border border-[#E2E5DF] bg-white dark:border-[#26312E] dark:bg-[#161D1B]"
              >
                <div className="space-y-1.5 border-b border-[#ECEEE9] bg-[#F8F9F7] px-4 py-3.5 dark:border-[#232D2A] dark:bg-[#121816] sm:px-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                      {entry.meaningEn}
                    </h2>
                    <span className="text-xs text-[#626E6A] dark:text-[#8E9B96]">
                      {PHRASE_CATEGORY_LABELS[entry.category]}
                    </span>
                  </div>
                  <p className="text-xs text-[#4F5B57] dark:text-[#98A6A1]">
                    Kiswahili bridge: <strong className="font-medium text-[#2A3531] dark:text-[#D1DDD8]">{entry.meaningSw}</strong>
                  </p>
                  <p className="max-w-3xl text-xs leading-relaxed text-[#5D6965] dark:text-[#98A6A1]">
                    {entry.contextNote}
                  </p>
                </div>

                <div>
                  {entry.forms.map((form) => {
                    const lang = LANGUAGE_BY_ID[form.languageId];
                    const key = `${entry.id}:${form.languageId}`;
                    const isCopied = copiedKey === key;

                    return (
                      <div
                        key={key}
                        className="flex flex-col gap-3 border-b border-[#ECEEE9] px-4 py-3.5 last:border-b-0 dark:border-[#232D2A] sm:flex-row sm:items-start sm:justify-between sm:px-5"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#5B6662] dark:text-[#98A6A1]">
                            <span className="font-medium text-[#17211E] dark:text-[#EDF2F0]">
                              {lang?.displayName ?? form.languageId}
                            </span>
                            {lang?.languageCode && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{lang.languageCode}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                form.verification === 'widely_verified'
                                  ? 'text-[#146B4F] dark:text-[#34B88A]'
                                  : 'text-[#9A5B13] dark:text-[#E5B06B]'
                              }
                            >
                              {getVerificationLabel(form.verification)}
                            </span>
                          </div>

                          <p className="font-display text-lg font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                            {form.text}
                          </p>

                          {form.response && (
                            <p className="text-xs text-[#45514D] dark:text-[#B1C0BA]">
                              Common reply: <span className="font-medium text-[#17211E] dark:text-[#EDF2F0]">{form.response}</span>
                            </p>
                          )}

                          {form.note && (
                            <p className="max-w-2xl text-xs leading-relaxed text-[#626E6A] dark:text-[#8E9B96]">
                              {form.note}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pt-1">
                          <button
                            type="button"
                            onClick={() => void handleCopy(key, form.text)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DCE0DA] bg-white px-3 py-1.5 text-xs font-medium text-[#2A3531] transition-colors hover:bg-[#F3F5F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#1B2421] dark:text-[#DCE5E1] dark:hover:bg-[#24302C]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#146B4F] dark:text-[#34B88A]" aria-hidden="true" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                Copy
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onSendToTranslator({
                                text: form.text,
                                sourceLanguageId: form.languageId,
                              })
                            }
                            className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-lg border border-[#DCE0DA] bg-[#F8F9F7] px-3 py-1.5 text-xs font-medium text-[#146B4F] transition-colors hover:border-[#146B4F]/60 hover:bg-[#EDF5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#131C19] dark:text-[#34B88A] dark:hover:bg-[#162D25]"
                          >
                            Translate
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          ) : (
            <div className="space-y-3 rounded-2xl border border-[#E2E5DF] bg-white p-8 text-center dark:border-[#26312E] dark:bg-[#161D1B]">
              <p className="text-sm text-[#4F5B57] dark:text-[#A4B2AD]">
                No offline phrase matched your current search and filter.
              </p>
              <button
                type="button"
                onClick={() =>
                  onSuggestUpdate({
                    category: 'other',
                    languageName:
                      selectedLanguageId !== 'all'
                        ? LANGUAGE_BY_ID[selectedLanguageId]?.displayName ?? ''
                        : '',
                  })
                }
                className="min-h-[44px] rounded-xl bg-[#146B4F] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F553E] dark:bg-[#34B88A] dark:text-[#081C15]"
              >
                Suggest a phrase
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Cultural glossary content */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredGlossary.length > 0 ? (
            filteredGlossary.map((entry) => {
              const lang = LANGUAGE_BY_ID[entry.languageId];
              return (
                <article
                  key={entry.id}
                  className="flex flex-col rounded-2xl border border-[#E2E5DF] bg-white p-5 dark:border-[#26312E] dark:bg-[#161D1B]"
                >
                  <div className="space-y-1 border-b border-[#ECEEE9] pb-3 dark:border-[#232D2A]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h2 className="font-display text-lg font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                          {lang?.displayName ?? entry.languageId}
                        </h2>
                        {lang?.endonym && lang.endonym !== lang.displayName && (
                          <span className="text-xs text-[#5B6662] dark:text-[#98A6A1]">
                            {lang.endonym}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-xs ${
                          entry.verification === 'widely_verified'
                            ? 'text-[#146B4F] dark:text-[#34B88A]'
                            : 'text-[#9A5B13] dark:text-[#E5B06B]'
                        }`}
                      >
                        {getVerificationLabel(entry.verification)}
                      </span>
                    </div>
                    <p className="text-xs text-[#626E6A] dark:text-[#8E9B96]">
                      {lang?.family ?? 'Kenyan language'} ·{' '}
                      <span className="font-mono">{lang?.languageCode ?? 'No official code'}</span>
                    </p>
                  </div>

                  <div className="mt-3.5 flex-1 space-y-3 text-sm leading-relaxed text-[#45514D] dark:text-[#B0BFB9]">
                    <p>{entry.summary}</p>
                    <div className="space-y-0.5">
                      <h3 className="font-display text-xs font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                        Greeting etiquette
                      </h3>
                      <p className="text-xs leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
                        {entry.greetingEtiquette}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="font-display text-xs font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                        Language & writing notes
                      </h3>
                      <p className="text-xs leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
                        {entry.languageNotes}
                      </p>
                    </div>

                    {entry.keyTerms.length > 0 && (
                      <div className="border-t border-[#ECEEE9] pt-3 dark:border-[#232D2A]">
                        <h3 className="mb-2 font-display text-xs font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                          Key expressions
                        </h3>
                        <dl className="space-y-2">
                          {entry.keyTerms.map((term) => (
                            <div key={term.term} className="text-xs leading-relaxed">
                              <dt className="inline font-display font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                                {term.term}
                              </dt>
                              <dd className="inline text-[#4F5B57] dark:text-[#A4B2AD]">
                                {' '}— {term.meaning}. {term.context}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 border-t border-[#ECEEE9] pt-3 dark:border-[#232D2A]">
                    <button
                      type="button"
                      onClick={() =>
                        onSuggestUpdate({
                          category: 'language_name_update',
                          languageName: lang?.displayName ?? entry.languageId,
                          sourceLanguageId: entry.languageId,
                        })
                      }
                      className="min-h-[36px] text-xs font-medium text-[#146B4F] underline-offset-2 hover:underline dark:text-[#34B88A]"
                    >
                      Suggest a note or correction for {lang?.displayName ?? entry.languageId}
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="col-span-full space-y-3 rounded-2xl border border-[#E2E5DF] bg-white p-8 text-center dark:border-[#26312E] dark:bg-[#161D1B]">
              <p className="text-sm text-[#4F5B57] dark:text-[#A4B2AD]">
                No glossary entry matched “{query}”.
              </p>
              <button
                type="button"
                onClick={() =>
                  onSuggestUpdate({
                    category: 'missing_language',
                    languageName: query.trim(),
                  })
                }
                className="min-h-[44px] rounded-xl bg-[#146B4F] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F553E] dark:bg-[#34B88A] dark:text-[#081C15]"
              >
                Suggest a glossary entry
              </button>
            </div>
          )}
        </div>
      )}

      {/* Honest editorial footer */}
      <p className="text-xs leading-relaxed text-[#626E6A] dark:text-[#8E9B96]">
        Regional spellings and community greetings vary naturally across Kenya. Entries marked “Community review recommended” benefit from confirmation by fluent speakers. Only widely attested expressions are included; gaps are left open rather than invented.
      </p>
    </div>
  );
}
