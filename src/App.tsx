import { useEffect, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Info,
  Languages,
  MessageSquarePlus,
  Moon,
  Sun,
} from 'lucide-react';
import { APP_CONFIG } from './config/app.ts';
import { useOnlineStatus } from './hooks/useOnlineStatus.ts';
import { useTheme } from './hooks/useTheme.ts';
import {
  fetchServerConfig,
  type DemoSamplePhrase,
} from './lib/apiClient.ts';
import type { ProviderCapabilities, ProviderMode } from './types/translation.ts';
import { AboutInstallView } from './components/AboutInstallView.tsx';
import { LanguagesView } from './components/LanguagesView.tsx';
import { PhrasebookView } from './components/PhrasebookView.tsx';
import { SuggestView, type SuggestionPrefill } from './components/SuggestView.tsx';
import { TranslateView } from './components/TranslateView.tsx';

type AppTab = 'translate' | 'phrasebook' | 'languages' | 'suggest' | 'about';

const PREFERRED_LANG_STORAGE_KEY = 'lughalink-preferred-language';

function readStoredPreferredLang(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(PREFERRED_LANG_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: typeof Languages;
}> = [
  { id: 'translate', label: 'Translate', mobileLabel: 'Translate', icon: Languages },
  { id: 'phrasebook', label: 'Phrasebook', mobileLabel: 'Phrases', icon: BookMarked },
  { id: 'languages', label: 'Languages', mobileLabel: 'Languages', icon: BookOpen },
  { id: 'suggest', label: 'Suggest', mobileLabel: 'Suggest', icon: MessageSquarePlus },
  { id: 'about', label: 'About', mobileLabel: 'About', icon: Info },
];

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();

  const [activeTab, setActiveTab] = useState<AppTab>('translate');
  const [targetLanguageId, setTargetLanguageId] = useState<string>(
    APP_CONFIG.defaultTargetLanguageId,
  );
  const [preferredLanguageId, setPreferredLanguageId] = useState<string | null>(
    readStoredPreferredLang,
  );
  const [capabilities, setCapabilities] = useState<ProviderCapabilities | null>(null);
  const [demoSamplePhrases, setDemoSamplePhrases] = useState<DemoSamplePhrase[]>([]);
  const [suggestionPrefill, setSuggestionPrefill] =
    useState<SuggestionPrefill | null>(null);
  const [translateHandoff, setTranslateHandoff] = useState<{
    text: string;
    sourceLanguageId: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchServerConfig()
      .then((config) => {
        if (!active) return;
        setCapabilities(config.capabilities);
        setDemoSamplePhrases(config.demoSamplePhrases);
      })
      .catch(() => {
        // Keep app usable even if initial config fetch fails offline
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSetPreferredLanguage = (id: string | null) => {
    setPreferredLanguageId(id);
    try {
      if (id) {
        window.localStorage.setItem(PREFERRED_LANG_STORAGE_KEY, id);
      } else {
        window.localStorage.removeItem(PREFERRED_LANG_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  };

  const handleOpenSuggest = (prefill: SuggestionPrefill) => {
    setSuggestionPrefill(prefill);
    setActiveTab('suggest');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const providerMode: ProviderMode = capabilities?.mode ?? 'demo';

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#17211E] dark:bg-[#0F1413] dark:text-[#EDF2F0]">
      {/* Top Bar Contract: 3 clean zones on desktop, compact 2 zones on mobile */}
      <header className="sticky top-0 z-30 border-b border-[#E5E8E2] bg-[#FAFAF8]/92 backdrop-blur-md dark:border-[#232D2A] dark:bg-[#0F1413]/92">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('translate')}
            className="shrink-0 whitespace-nowrap font-display text-lg font-bold tracking-tight text-[#146B4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#146B4F] dark:text-[#34B88A]"
          >
            {APP_CONFIG.name}
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#146B4F] ${
                    active
                      ? 'text-[#146B4F] dark:text-[#34B88A]'
                      : 'text-[#4F5B57] hover:text-[#17211E] dark:text-[#98A6A1] dark:hover:text-[#EDF2F0]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[11px] h-0.5 rounded-full bg-[#146B4F] dark:bg-[#34B88A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single utility action (theme toggle) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#3A4642] transition-colors hover:bg-[#ECEEE9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:text-[#C5D1CD] dark:hover:bg-[#1D2623]"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
        {activeTab === 'translate' && (
          <TranslateView
            isOnline={isOnline}
            providerMode={providerMode}
            providerLabel={capabilities?.providerLabel ?? 'Demo mode'}
            demoSamplePhrases={demoSamplePhrases}
            preferredLanguageId={preferredLanguageId}
            targetLanguageId={targetLanguageId}
            onChangePreferredLanguage={handleSetPreferredLanguage}
            onChangeTargetLanguage={setTargetLanguageId}
            onOpenLanguages={() => setActiveTab('languages')}
            onOpenPhrasebook={() => setActiveTab('phrasebook')}
            handoff={translateHandoff}
            onClearHandoff={() => setTranslateHandoff(null)}
            onSuggestIssue={(ctx) => handleOpenSuggest(ctx)}
          />
        )}

        {activeTab === 'phrasebook' && (
          <PhrasebookView
            isOnline={isOnline}
            preferredLanguageId={preferredLanguageId}
            onSendToTranslator={({ text, sourceLanguageId }) => {
              setTranslateHandoff({ text, sourceLanguageId, nonce: Date.now() });
              setActiveTab('translate');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSuggestUpdate={(ctx) => handleOpenSuggest(ctx)}
          />
        )}

        {activeTab === 'languages' && (
          <LanguagesView
            preferredLanguageId={preferredLanguageId}
            onUseAsTarget={(id) => {
              setTargetLanguageId(id);
              setActiveTab('translate');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSuggestUpdate={(languageName, category) =>
              handleOpenSuggest({ category, languageName })
            }
          />
        )}

        {activeTab === 'suggest' && (
          <SuggestView
            prefill={suggestionPrefill}
            onClearPrefill={() => setSuggestionPrefill(null)}
          />
        )}

        {activeTab === 'about' && (
          <AboutInstallView capabilities={capabilities} isOnline={isOnline} />
        )}
      </main>

      {/* Quiet desktop footer */}
      <footer className="hidden border-t border-[#E5E8E2] py-6 text-xs text-[#636F6B] dark:border-[#232D2A] dark:text-[#8E9B96] md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6">
          <span>{APP_CONFIG.name} · Kenya-focused local language tool</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('languages')}
              className="hover:text-[#146B4F] dark:hover:text-[#34B88A]"
            >
              Language registry
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className="hover:text-[#146B4F] dark:hover:text-[#34B88A]"
            >
              Install & privacy
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile bottom tab navigation (compact 56px + safe area to stay well under 15% sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#E5E8E2] bg-[#FAFAF8]/95 pb-safe backdrop-blur-md dark:border-[#232D2A] dark:bg-[#0F1413]/95 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-0.5 py-2 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#146B4F] ${
                active
                  ? 'text-[#146B4F] dark:text-[#34B88A]'
                  : 'text-[#5A6662] dark:text-[#8E9B96]'
              }`}
            >
              <Icon
                className="h-5 w-5"
                strokeWidth={active ? 2.25 : 1.75}
                aria-hidden="true"
              />
              <span className="truncate">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
