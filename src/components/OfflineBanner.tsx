import { WifiOff } from 'lucide-react';

interface OfflineBannerProps {
  onOpenLanguages: () => void;
  onOpenPhrasebook?: () => void;
}

export function OfflineBanner({ onOpenLanguages, onOpenPhrasebook }: OfflineBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-3 rounded-2xl border border-[#E6CE9E] bg-[#FDF7ED] p-4 text-[#6B3F0B] dark:border-[#533D1B] dark:bg-[#221B11] dark:text-[#F0C98E] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <WifiOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="space-y-0.5 text-sm leading-snug">
          <p className="font-medium">You are currently offline</p>
          <p className="text-[#7C4C13] dark:text-[#DFB675]">
            Live detection and translation require a connection. The phrasebook, cultural glossary, and language directory still work offline.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {onOpenPhrasebook && (
          <button
            type="button"
            onClick={onOpenPhrasebook}
            className="min-h-[44px] whitespace-nowrap rounded-xl bg-[#6B3F0B] px-4 py-2 text-sm font-medium text-[#FDF7ED] transition-colors hover:bg-[#553208] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:bg-[#F0C98E] dark:text-[#221B11] dark:hover:bg-[#F4D6A8]"
          >
            Open phrasebook
          </button>
        )}
        <button
          type="button"
          onClick={onOpenLanguages}
          className="min-h-[44px] whitespace-nowrap rounded-xl border border-[#D9B675] bg-white px-4 py-2 text-sm font-medium text-[#6B3F0B] transition-colors hover:bg-[#FAF0DD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146B4F] dark:border-[#6A4E22] dark:bg-[#17120B] dark:text-[#F0C98E] dark:hover:bg-[#2C2315]"
        >
          Browse languages
        </button>
      </div>
    </div>
  );
}
