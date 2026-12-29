import {
  KENYAN_LANGUAGES,
  LANGUAGE_BY_ID,
  type KenyanLanguage,
  type LanguageFamily,
} from '../data/kenyanLanguages.ts';

export interface PairEvaluation {
  supported: boolean;
  route: 'direct' | 'bridge' | 'unsupported';
  requiresBridge: boolean;
  recommendedBridgeId: string | null;
  reason: string;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterLanguages(
  query: string,
  options?: {
    family?: LanguageFamily | 'all';
    onlyTranslatable?: boolean;
    onlyLocal?: boolean;
    languages?: readonly KenyanLanguage[];
  },
): KenyanLanguage[] {
  const source = options?.languages ?? KENYAN_LANGUAGES;
  const normalizedQuery = normalizeSearchText(query);

  return source.filter((lang) => {
    if (options?.onlyLocal && lang.isBridge) return false;
    if (options?.onlyTranslatable && !lang.translationSupported) return false;
    if (options?.family && options.family !== 'all' && lang.family !== options.family) {
      return false;
    }

    if (!normalizedQuery) return true;

    const haystacks = [
      lang.displayName,
      lang.endonym ?? '',
      lang.languageCode ?? '',
      lang.family,
      ...lang.alternativeNames,
    ].map(normalizeSearchText);

    return haystacks.some((entry) => entry.includes(normalizedQuery));
  });
}

export function getLanguageById(id: string | null | undefined): KenyanLanguage | undefined {
  if (!id) return undefined;
  return LANGUAGE_BY_ID[id];
}

export function evaluateLanguagePair(
  sourceId: string | null | undefined,
  targetId: string | null | undefined,
  preferredBridgeId = 'kiswahili',
): PairEvaluation {
  const source = getLanguageById(sourceId);
  const target = getLanguageById(targetId);

  if (!source || !target) {
    return {
      supported: false,
      route: 'unsupported',
      requiresBridge: false,
      recommendedBridgeId: null,
      reason: 'Select valid source and target languages from the Kenya-focused list.',
    };
  }

  if (source.id === target.id) {
    return {
      supported: false,
      route: 'unsupported',
      requiresBridge: false,
      recommendedBridgeId: null,
      reason: 'Source and target languages are the same. Choose a different target language.',
    };
  }

  if (!source.translationSupported) {
    return {
      supported: false,
      route: 'unsupported',
      requiresBridge: false,
      recommendedBridgeId: null,
      reason: `${source.displayName} is not currently enabled for translation. ${source.statusNote}`,
    };
  }

  if (!target.translationSupported) {
    return {
      supported: false,
      route: 'unsupported',
      requiresBridge: false,
      recommendedBridgeId: null,
      reason: `${target.displayName} is not currently enabled for translation. ${target.statusNote}`,
    };
  }

  // If either language is a bridge language (Kiswahili or English), direct route applies
  if (source.isBridge || target.isBridge) {
    return {
      supported: true,
      route: 'direct',
      requiresBridge: false,
      recommendedBridgeId: null,
      reason: `Direct pair: ${source.displayName} to ${target.displayName}.`,
    };
  }

  // Local-to-local translation uses a transparent bridge language
  const validBridge =
    getLanguageById(preferredBridgeId)?.isBridge &&
    getLanguageById(preferredBridgeId)?.translationSupported
      ? preferredBridgeId
      : 'kiswahili';
  const bridgeName = getLanguageById(validBridge)?.displayName ?? 'Kiswahili';

  return {
    supported: true,
    route: 'bridge',
    requiresBridge: true,
    recommendedBridgeId: validBridge,
    reason: `Direct ${source.displayName} to ${target.displayName} translation is not yet available. A two-step bridge route via ${bridgeName} is offered.`,
  };
}

export function canSwapPair(
  sourceId: string | null | undefined,
  targetId: string | null | undefined,
): boolean {
  if (!sourceId || !targetId || sourceId === targetId) return false;
  return evaluateLanguagePair(targetId, sourceId).supported;
}

export function formatPairLabel(
  sourceName: string,
  targetName: string,
  bridgeName?: string | null,
): string {
  if (bridgeName) {
    return `${sourceName} → ${bridgeName} → ${targetName}`;
  }
  return `${sourceName} → ${targetName}`;
}

export function getSupportStatusLabel(status: KenyanLanguage['status']): string {
  switch (status) {
    case 'supported':
      return 'Supported';
    case 'limited':
      return 'Limited support';
    case 'coming_soon':
      return 'Coming soon';
    case 'not_yet_supported':
      return 'Not yet supported';
  }
}

export function formatConfidencePercent(confidence: number | null): string | null {
  if (confidence === null || Number.isNaN(confidence)) return null;
  const clamped = Math.max(0, Math.min(1, confidence));
  return `${Math.round(clamped * 100)}%`;
}

export function getUiStateSummary(params: {
  isOnline: boolean;
  inputLength: number;
  maxLength: number;
  errorMessage: string | null;
  isUncertain: boolean;
  mode: 'live' | 'demo';
}): {
  canSubmit: boolean;
  lengthState: 'empty' | 'ok' | 'long' | 'too_long';
  offlineWarning: string | null;
} {
  const lengthState =
    params.inputLength === 0
      ? 'empty'
      : params.inputLength > params.maxLength
        ? 'too_long'
        : params.inputLength >= 1200
          ? 'long'
          : 'ok';

  return {
    canSubmit: params.isOnline && lengthState !== 'empty' && lengthState !== 'too_long',
    lengthState,
    offlineWarning: params.isOnline
      ? null
      : 'You appear to be offline. Live language detection and translation need an internet connection, though the language directory remains available.',
  };
}
