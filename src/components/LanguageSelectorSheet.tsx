import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import {
  BRIDGE_LANGUAGES,
  KENYAN_LANGUAGES,
  type KenyanLanguage,
  type LanguageFamily,
} from '../data/kenyanLanguages.ts';
import { filterLanguages, getSupportStatusLabel } from '../lib/languageUtils.ts';

interface LanguageSelectorSheetProps {
  open: boolean;
  title: string;
  selectedId: string | null;
  includeAutoDetect?: boolean;
  allowUnsupportedSelection?: boolean;
  excludeId?: string | null;
  preferredLanguageId?: string | null;
  onSelect: (languageId: string | null) => void;
  onSuggestMissing: (query: string) => void;
  onClose: () => void;
}

const FAMILY_FILTERS: Array<{ value: LanguageFamily | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'Bantu', label: 'Bantu' },
  { value: 'Nilotic', label: 'Nilotic' },
  { value: 'Cushitic', label: 'Cushitic' },
  { value: 'Urban Register', label: 'Urban' },
  { value: 'Sign Language', label: 'Sign' },
];

export function LanguageSelectorSheet({
  open,
  title,
  selectedId,
  includeAutoDetect = false,
  allowUnsupportedSelection = false,
  excludeId = null,
  preferredLanguageId = null,
  onSelect,
  onSuggestMissing,
  onClose,
}: LanguageSelectorSheetProps) {
  const [query, setQuery] = useState('');
  const [familyFilter, setFamilyFilter] = useState<LanguageFamily | 'all'>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setFamilyFilter('all');
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const filteredLocalLanguages = useMemo(() => {
    const matches = filterLanguages(query, {
      family: familyFilter,
      onlyLocal: true,
      languages: KENYAN_LANGUAGES,
    });
    return [...matches].sort((a, b) => {
      // User's preferred language first when matching
      if (preferredLanguageId) {
        if (a.id === preferredLanguageId) return -1;
        if (b.id === preferredLanguageId) return 1;
      }
      // Supported & limited ahead of coming soon / not yet supported
      const rank = (lang: KenyanLanguage) => {
        if (lang.status === 'supported') return 0;
        if (lang.status === 'limited') return 1;
        if (lang.status === 'coming_soon') return 2;
        return 3;
      };
      const diff = rank(a) - rank(b);
      if (diff !== 0) return diff;
      return a.displayName.localeCompare(b.displayName);
    });
  }, [query, familyFilter, preferredLanguageId]);

  const matchingBridges = useMemo(() => {
    if (familyFilter !== 'all') return [];
    return filterLanguages(query, { languages: BRIDGE_LANGUAGES });
  }, [query, familyFilter]);

  if (!open) return null;

  const renderLanguageRow = (lang: KenyanLanguage) => {
    const isSelected = selectedId === lang.id;
    const isExcluded = excludeId === lang.id;
    const disabled =
      isExcluded || (!allowUnsupportedSelection && !lang.translationSupported);
    const isPreferred = preferredLanguageId === lang.id;

    return (
      <button
        key={lang.id}
        type="button"
        disabled={disabled}
        onClick={() => {
          onSelect(lang.id);
          onClose();
        }}
        className={`flex min-h-[58px] w-full items-start justify-between gap-3 border-b border-[#ECEEE9] px-4 py-3 text-left transition-colors last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#146B4F] dark:border-[#232D2A] ${
          isSelected
            ? 'bg-[#EDF5F1] text-[#0E4A36] dark:bg-[#162D25] dark:text-[#7AD9B6]'
            : disabled
              ? 'cursor-not-allowed opacity-65'
              : 'hover:bg-[#F4F6F3] dark:hover:bg-[#1D2623]'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-display text-[15px] font-semibold text-[#17211E] dark:text-[#EDF2F0]">
              {lang.displayName}
            </span>
            {lang.endonym && lang.endonym !== lang.displayName && (
              <span className="text-xs text-[#5B6662] dark:text-[#98A6A1]">
                {lang.endonym}
              </span>
            )}
            {isPreferred && (
              <span className="text-xs font-medium text-[#146B4F] dark:text-[#34B88A]">
                Preferred
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#5B6662] dark:text-[#98A6A1]">
            <span
              className={
                lang.status === 'supported'
                  ? 'font-medium text-[#146B4F] dark:text-[#34B88A]'
                  : lang.status === 'limited'
                    ? 'font-medium text-[#9A5B13] dark:text-[#E5B06B]'
                    : 'text-[#6A7370] dark:text-[#8E9B96]'
              }
            >
              {getSupportStatusLabel(lang.status)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{lang.family}</span>
            {lang.languageCode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{lang.languageCode}</span>
              </>
            )}
            {isExcluded && (
              <>
                <span aria-hidden="true">·</span>
                <span>Already selected</span>
              </>
            )}
          </div>
          {lang.alternativeNames.length > 0 && (
            <p className="truncate text-xs text-[#6E7874] dark:text-[#889590]">
              Also: {lang.alternativeNames.slice(0, 3).join(', ')}
            </p>
          )}
        </div>
        <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center">
          {isSelected && (
            <Check className="h-5 w-5 text-[#146B4F] dark:text-[#34B88A]" aria-hidden="true" />
          )}
        </div>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A0F0D]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-selector-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-[#161D1B] sm:max-h-[82vh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-[#D3D8D3] dark:bg-[#313D39]" />
        </div>

        <div className="flex items-center justify-between border-b border-[#ECEEE9] px-4 py-3 dark:border-[#232D2A]">
          <h2
            id="language-selector-title"
            className="font-display text-lg font-semibold text-[#17211E] dark:text-[#EDF2F0]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close language selector"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#4E5A56] transition-colors hover:bg-[#F2F4F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:text-[#A4B2AD] dark:hover:bg-[#212B28]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Search & family filters */}
        <div className="space-y-3 border-b border-[#ECEEE9] px-4 py-3 dark:border-[#232D2A]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6A7571] dark:text-[#8E9B96]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Kenyan languages, other names, or code"
              aria-label="Search Kenyan languages"
              className="min-h-[46px] w-full rounded-xl border border-[#DCE0DA] bg-[#F8F9F7] pl-10 pr-4 text-sm text-[#17211E] placeholder:text-[#737E7A] focus:border-[#146B4F] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B4F]/25 dark:border-[#2D3935] dark:bg-[#101614] dark:text-[#EDF2F0] dark:placeholder:text-[#7F8C87] dark:focus:border-[#34B88A] dark:focus:bg-[#141C19]"
            />
          </div>

          <div
            className="flex gap-1.5 overflow-x-auto pb-0.5"
            role="tablist"
            aria-label="Filter by language family"
          >
            {FAMILY_FILTERS.map((item) => {
              const active = familyFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFamilyFilter(item.value)}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] ${
                    active
                      ? 'bg-[#146B4F] text-white dark:bg-[#34B88A] dark:text-[#081C15]'
                      : 'bg-[#F2F4F1] text-[#3F4A46] hover:bg-[#E7EAE5] dark:bg-[#202926] dark:text-[#B8C5C0] dark:hover:bg-[#293531]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable options list */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {includeAutoDetect && !query.trim() && familyFilter === 'all' && (
            <button
              type="button"
              onClick={() => {
                onSelect(null);
                onClose();
              }}
              className={`flex min-h-[54px] w-full items-center justify-between gap-3 border-b border-[#ECEEE9] px-4 py-3 text-left transition-colors dark:border-[#232D2A] ${
                selectedId === null
                  ? 'bg-[#EDF5F1] dark:bg-[#162D25]'
                  : 'hover:bg-[#F4F6F3] dark:hover:bg-[#1D2623]'
              }`}
            >
              <div>
                <p className="font-display text-[15px] font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                  Auto-detect Kenyan language
                </p>
                <p className="text-xs text-[#5B6662] dark:text-[#98A6A1]">
                  Matches only against languages enabled for this app
                </p>
              </div>
              {selectedId === null && (
                <Check className="h-5 w-5 shrink-0 text-[#146B4F] dark:text-[#34B88A]" aria-hidden="true" />
              )}
            </button>
          )}

          {matchingBridges.length > 0 && (
            <div>
              <div className="bg-[#F8F9F7] px-4 py-2 text-xs font-medium text-[#56615D] dark:bg-[#121816] dark:text-[#95A39E]">
                Quick-access bridge languages
              </div>
              <div className="grid grid-cols-2 gap-2 border-b border-[#ECEEE9] p-3 dark:border-[#232D2A]">
                {matchingBridges.map((lang) => {
                  const isSelected = selectedId === lang.id;
                  const disabled = excludeId === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        onSelect(lang.id);
                        onClose();
                      }}
                      className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] ${
                        isSelected
                          ? 'border-[#146B4F] bg-[#EDF5F1] text-[#0E4A36] dark:border-[#34B88A] dark:bg-[#162D25] dark:text-[#7AD9B6]'
                          : disabled
                            ? 'cursor-not-allowed border-[#E4E6E1] opacity-55 dark:border-[#26312E]'
                            : 'border-[#DCE0DA] bg-white hover:border-[#146B4F]/50 hover:bg-[#F5F8F6] dark:border-[#2C3834] dark:bg-[#1A2320] dark:hover:border-[#34B88A]/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                          {lang.displayName}
                        </p>
                        <p className="truncate text-xs text-[#5B6662] dark:text-[#98A6A1]">
                          Bridge · <span className="font-mono">{lang.languageCode}</span>
                        </p>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[#146B4F] dark:text-[#34B88A]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <div className="bg-[#F8F9F7] px-4 py-2 text-xs font-medium text-[#56615D] dark:bg-[#121816] dark:text-[#95A39E]">
              Kenyan local languages ({filteredLocalLanguages.length})
            </div>
            {filteredLocalLanguages.length > 0 ? (
              filteredLocalLanguages.map(renderLanguageRow)
            ) : (
              <div className="space-y-3 px-4 py-8 text-center">
                <p className="text-sm text-[#4C5753] dark:text-[#A4B2AD]">
                  No configured Kenyan language matched “{query}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSuggestMissing(query.trim());
                  }}
                  className="min-h-[44px] rounded-xl border border-[#DCE0DA] px-4 py-2 text-sm font-medium text-[#146B4F] transition-colors hover:bg-[#EDF5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#2C3834] dark:text-[#34B88A] dark:hover:bg-[#162D25]"
                >
                  Suggest this language
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
