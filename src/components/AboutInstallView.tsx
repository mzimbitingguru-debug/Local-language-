import { Check, Download, Share, Smartphone, ShieldCheck, Globe2 } from 'lucide-react';
import { APP_CONFIG } from '../config/app.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import type { ProviderCapabilities } from '../types/translation.ts';

interface AboutInstallViewProps {
  capabilities: ProviderCapabilities | null;
  isOnline: boolean;
}

export function AboutInstallView({ capabilities, isOnline }: AboutInstallViewProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-[#17211E] dark:text-[#EDF2F0] sm:text-3xl">
          About & install {APP_CONFIG.name}
        </h1>
        <p className="text-sm leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
          Designed for Kenyan mobile browsers first, with clear boundaries around what is supported, how privacy is protected, and how to install it on your phone.
        </p>
      </div>

      {/* PWA Install Card */}
      <section className="space-y-4 rounded-2xl border border-[#E2E5DF] bg-white p-5 dark:border-[#26312E] dark:bg-[#161D1B] sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF5F1] text-[#146B4F] dark:bg-[#162D25] dark:text-[#34B88A]">
            <Smartphone className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#17211E] dark:text-[#EDF2F0]">
              Install as an app
            </h2>
            <p className="text-sm leading-relaxed text-[#4F5B57] dark:text-[#A4B2AD]">
              Add {APP_CONFIG.name} to your home screen for quick launch, full-screen layout, and offline access to the Kenyan language directory.
            </p>
          </div>
        </div>

        {isInstalled ? (
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[#146B4F] dark:text-[#34B88A]">
            <Check className="h-4 w-4" aria-hidden="true" />
            Already running in installed app mode.
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={() => void install()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#146B4F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F553E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:bg-[#34B88A] dark:text-[#081C15] dark:hover:bg-[#49C89B]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Install {APP_CONFIG.shortName}
          </button>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className={`space-y-1.5 rounded-xl border p-4 text-sm ${
                isAndroid
                  ? 'border-[#146B4F]/40 bg-[#EDF5F1]/60 dark:border-[#34B88A]/40 dark:bg-[#162D25]/60'
                  : 'border-[#E5E8E2] bg-[#F8F9F7] dark:border-[#26312E] dark:bg-[#121816]'
              }`}
            >
              <p className="font-display font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                Android (Chrome)
              </p>
              <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#4A5652] dark:text-[#A4B2AD]">
                <li>Open the menu button (three dots) in the top right.</li>
                <li>Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li>
                <li>Confirm to place {APP_CONFIG.shortName} alongside your apps.</li>
              </ol>
            </div>

            <div
              className={`space-y-1.5 rounded-xl border p-4 text-sm ${
                isIOS
                  ? 'border-[#146B4F]/40 bg-[#EDF5F1]/60 dark:border-[#34B88A]/40 dark:bg-[#162D25]/60'
                  : 'border-[#E5E8E2] bg-[#F8F9F7] dark:border-[#26312E] dark:bg-[#121816]'
              }`}
            >
              <p className="font-display font-semibold text-[#17211E] dark:text-[#EDF2F0]">
                iPhone / iPad (Safari)
              </p>
              <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#4A5652] dark:text-[#A4B2AD]">
                <li className="flex items-start gap-1">
                  <span>Tap the <strong>Share</strong> icon in the Safari toolbar.</span>
                  <Share className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> in the upper right corner.</li>
              </ol>
            </div>
          </div>
        )}

        <p className="text-xs text-[#626E6A] dark:text-[#8E9B96]">
          Connection right now: {isOnline ? 'Online (detection and translation available).' : 'Offline (cached interface and language list remain available).'}
        </p>
      </section>

      {/* Provider & Honesty section */}
      <section className="space-y-3 rounded-2xl border border-[#E2E5DF] bg-white p-5 dark:border-[#26312E] dark:bg-[#161D1B] sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2F4F1] text-[#2A3531] dark:bg-[#202926] dark:text-[#C5D1CD]">
            <Globe2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#17211E] dark:text-[#EDF2F0]">
              Translation provider transparency
            </h2>
            <p className="text-sm text-[#4F5B57] dark:text-[#A4B2AD]">
              Active provider:{' '}
              <strong className="font-medium text-[#17211E] dark:text-[#EDF2F0]">
                {capabilities?.providerLabel ?? 'Loading…'}
              </strong>
              {capabilities && ` · ${capabilities.mode === 'demo' ? 'Demo mode' : 'Live mode'}`}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-sm leading-relaxed text-[#4A5652] dark:text-[#A4B2AD]">
          <p>{capabilities?.notes ?? 'Provider calls run behind a server-side API so credentials never reach the browser.'}</p>
          <p>{capabilities?.confidenceDescription}</p>
          <p>
            When translating between two Kenyan local languages, the app routes transparently through Kiswahili or English and lets you inspect the intermediate text. It does not claim direct accuracy between every local pair.
          </p>
        </div>
      </section>

      {/* Privacy section */}
      <section className="space-y-3 rounded-2xl border border-[#E2E5DF] bg-white p-5 dark:border-[#26312E] dark:bg-[#161D1B] sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2F4F1] text-[#2A3531] dark:bg-[#202926] dark:text-[#C5D1CD]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#17211E] dark:text-[#EDF2F0]">
              Privacy & language policy
            </h2>
          </div>
        </div>

        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#4A5652] dark:text-[#A4B2AD]">
          <li>No translation history is saved in your browser or on the server by default.</li>
          <li>Submitted text and API credentials are never logged by the application server.</li>
          <li>Only display preferences—your light/dark theme and chosen preferred language—stay on your device.</li>
          <li>Kenya’s languages are listed respectfully from one configurable registry; no language is described as inferior or obscure.</li>
        </ul>
      </section>
    </div>
  );
}
