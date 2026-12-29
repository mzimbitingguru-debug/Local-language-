import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  KENYAN_LANGUAGES,
  type KenyanLanguage,
} from '../data/kenyanLanguages.ts';
import { filterLanguages, getSupportStatusLabel } from '../lib/languageUtils.ts';

type DirectoryFilter = 'all' | 'local' | 'bridge' | 'supported' | 'coming_soon';

interface LanguagesViewProps {
  preferredLanguageId: string | null;
  onUseAsTarget: (languageId: string) => void;
  onSuggestUpdate: (languageName: string, category: 'missing_language' | 'language_name_update') => void;
}

const FILTER_TABS: Array<{ id: DirectoryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'local', label: 'Local languages' },
  { id: 'supported', label: 'Enabled' },
  { id: 'coming_soon', label: 'Coming soon' },
  { id: 'bridge', label: 'Bridge' },
];

export function LanguagesView({
  preferredLanguageId,
  onUseAsTarget,
  onSuggestUpdate,
}: LanguagesViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DirectoryFilter>('all');

  const counts = useMemo(() => {
    const enabled = KENYAN_LANGUAGES.filter((l) => l.translationSupported).length;
    const comingSoon = KENYAN_LANGUAGES.filter(
      (l) => l.status === 'coming_soon' || l.status === 'not_yet_supported',
    ).length;
    return {
      total: KENYAN_LANGUAGES.length,
      enabled,
      comingSoon,
    };
  }, []);

  const filtered = useMemo(() => {
    let list = filterLanguages(query, { languages: KENYAN_LANGUAGES });
    if (filter === 'local') list = list.filter((l) => !l.isBridge);
    if (filter === 'bridge') list = list.filter((l) => l.isBridge);
    if (filter === 'supported') list = list.filter((l) => l.translationSupported);
    if (filter === 'coming_soon') {
      list = list.filter(
        (l) => l.status === 'coming_soon' || l.status === 'not_yet_supported',
      );
    }
    return list;
  }, [query, filter]);

  const statusTextClass = (lang: KenyanLanguage) => {
    if (lang.status === 'supported') {
      return 'font-medium text-[#146B4F] dark:text-[#34B88A]';
    }
    if (lang.status === 'limited') {
      return 'font-medium text-[#9A5B13] dark:text-[#E5B06B]';
    }
    return 'text-[#626E6A] dark:text-[#8E9B96]';
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-[#17211E] dark:text-[#EDF2F0] sm:text-3xl">
          Kenyan languages directory
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
          Kenya is home to dozens of distinct languages. This list is configured in a single file so support status, names, and verified ISO codes stay honest and easy to update.
        </p>
        <p className="font-mono text-xs tabular-nums text-[#626E6A] dark:text-[#8E9B96]">
          {counts.total} listed · {counts.enabled} enabled for live translation · {counts.comingSoon} coming soon or not yet supported
        </p>
      </div>

      {/* Search & filter controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6A7571] dark:text-[#8E9B96]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, alternative name, or code"
            aria-label="Search language directory"
            className="min-h-[46px] w-full rounded-xl border border-[#DCE0DA] bg-white pl-10 pr-4 text-sm text-[#17211E] placeholder:text-[#737E7A] focus:border-[#146B4F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B4F]/25 dark:border-[#2B3733] dark:bg-[#161D1B] dark:text-[#EDF2F0] dark:placeholder:text-[#7F8C87] dark:focus:border-[#34B88A]"
          />
        </div>

        <div
          className="flex gap-1.5 overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="Filter languages by status"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] ${
                  active
                    ? 'bg-[#146B4F] text-white dark:bg-[#34B88A] dark:text-[#081C15]'
                    : 'bg-[#EEF0EC] text-[#3B4743] hover:bg-[#E2E5DF] dark:bg-[#1F2926] dark:text-[#B8C5C0] dark:hover:bg-[#293531]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hairline directory list */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E5DF] bg-white dark:border-[#26312E] dark:bg-[#161D1B]">
        {filtered.length > 0 ? (
          filtered.map((lang) => (
            <div
              key={lang.id}
              className="flex flex-col gap-3 border-b border-[#ECEEE9] p-4 last:border-b-0 dark:border-[#232D2A] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h2 className="font-display text-base font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                    {lang.displayName}
                  </h2>
                  {lang.endonym && lang.endonym !== lang.displayName && (
                    <span className="text-xs text-[#5B6662] dark:text-[#98A6A1]">
                      {lang.endonym}
                    </span>
                  )}
                  {preferredLanguageId === lang.id && (
                    <span className="text-xs font-medium text-[#146B4F] dark:text-[#34B88A]">
                      Preferred
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#5B6662] dark:text-[#98A6A1]">
                  <span className={statusTextClass(lang)}>
                    {getSupportStatusLabel(lang.status)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{lang.family}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">
                    {lang.languageCode ?? 'No official code'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {lang.isBridge ? 'Direct pair' : lang.translationSupported ? 'Bridge for local pairs' : 'Not yet enabled'}
                  </span>
                </div>

                {lang.alternativeNames.length > 0 && (
                  <p className="text-xs text-[#697470] dark:text-[#899792]">
                    Also known as: {lang.alternativeNames.join(', ')}
                  </p>
                )}

                <p className="max-w-2xl text-xs leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
                  {lang.statusNote}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {lang.translationSupported ? (
                  <button
                    type="button"
                    onClick={() => onUseAsTarget(lang.id)}
                    className="min-h-[44px] whitespace-nowrap rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] px-4 py-2 text-sm font-medium text-[#17211E] transition-colors hover:border-[#146B4F] hover:bg-[#EDF5F1] hover:text-[#0E4A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:bg-[#1A2320] dark:text-[#E1E9E6] dark:hover:border-[#34B88A] dark:hover:bg-[#162D25] dark:hover:text-[#7AD9B6]"
                  >
                    Use in translator
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSuggestUpdate(lang.displayName, 'language_name_update')}
                    className="min-h-[44px] whitespace-nowrap rounded-xl border border-[#DCE0DA] px-4 py-2 text-sm font-medium text-[#4A5652] transition-colors hover:bg-[#F3F5F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:text-[#B3C1BC] dark:hover:bg-[#202926]"
                  >
                    Suggest update
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="space-y-3 p-8 text-center">
            <p className="text-sm text-[#4F5B57] dark:text-[#A4B2AD]">
              No language matched “{query}” in this filter.
            </p>
            <button
              type="button"
              onClick={() => onSuggestUpdate(query.trim(), 'missing_language')}
              className="min-h-[44px] rounded-xl bg-[#146B4F] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F553E] dark:bg-[#34B88A] dark:text-[#081C15]"
            >
              Suggest a missing language
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
