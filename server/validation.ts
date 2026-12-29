import { APP_CONFIG } from '../src/config/app.ts';
import {
  DETECTION_SUPPORTED_LANGUAGES,
  LANGUAGE_BY_ID,
} from '../src/data/kenyanLanguages.ts';
import { evaluateLanguagePair } from '../src/lib/languageUtils.ts';
import type {
  ApiErrorPayload,
  SuggestionCategory,
  SuggestionPayload,
} from '../src/types/translation.ts';

export interface ValidationOk<T> {
  ok: true;
  data: T;
}

export interface ValidationFail {
  ok: false;
  status: number;
  error: ApiErrorPayload;
}

export type ValidationResult<T> = ValidationOk<T> | ValidationFail;

export interface DetectRequestValidated {
  text: string;
  candidateLanguageIds: string[];
}

export interface TranslateRequestValidated {
  text: string;
  sourceLanguageId: string;
  targetLanguageId: string;
  bridgeLanguageId: string | null;
  route: 'direct' | 'bridge';
}

const VALID_SUGGESTION_CATEGORIES = new Set<SuggestionCategory>([
  'missing_language',
  'incorrect_translation',
  'wrong_detection',
  'language_name_update',
  'other',
]);

function normalizeTextInput(raw: unknown): ValidationResult<string> {
  if (typeof raw !== 'string') {
    return {
      ok: false,
      status: 400,
      error: {
        error: 'Please enter text as plain words before continuing.',
        code: 'INVALID_INPUT',
      },
    };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      status: 400,
      error: {
        error: 'Please enter or paste some text first.',
        code: 'EMPTY_INPUT',
      },
    };
  }

  if (trimmed.length > APP_CONFIG.maxInputLength) {
    return {
      ok: false,
      status: 413,
      error: {
        error: `Text is too long. Please shorten it to ${APP_CONFIG.maxInputLength} characters or fewer.`,
        code: 'TEXT_TOO_LONG',
      },
    };
  }

  return { ok: true, data: trimmed };
}

export function validateDetectRequest(body: unknown): ValidationResult<DetectRequestValidated> {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      status: 400,
      error: { error: 'Invalid request body.', code: 'INVALID_INPUT' },
    };
  }

  const record = body as Record<string, unknown>;
  const textResult = normalizeTextInput(record.text);
  if (!textResult.ok) return textResult;

  const candidateLanguageIds = DETECTION_SUPPORTED_LANGUAGES.map((lang) => lang.id);

  return {
    ok: true,
    data: {
      text: textResult.data,
      candidateLanguageIds,
    },
  };
}

export function validateTranslateRequest(
  body: unknown,
): ValidationResult<TranslateRequestValidated> {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      status: 400,
      error: { error: 'Invalid request body.', code: 'INVALID_INPUT' },
    };
  }

  const record = body as Record<string, unknown>;
  const textResult = normalizeTextInput(record.text);
  if (!textResult.ok) return textResult;

  const sourceLanguageId =
    typeof record.sourceLanguageId === 'string' ? record.sourceLanguageId.trim() : '';
  const targetLanguageId =
    typeof record.targetLanguageId === 'string' ? record.targetLanguageId.trim() : '';
  const requestedBridge =
    typeof record.bridgeLanguageId === 'string' && record.bridgeLanguageId.trim()
      ? record.bridgeLanguageId.trim()
      : APP_CONFIG.defaultBridgeLanguageId;

  if (!sourceLanguageId || !LANGUAGE_BY_ID[sourceLanguageId]) {
    return {
      ok: false,
      status: 400,
      error: {
        error: 'The selected source language is not in the Kenya-focused language list.',
        code: 'UNKNOWN_LANGUAGE',
      },
    };
  }

  if (!targetLanguageId || !LANGUAGE_BY_ID[targetLanguageId]) {
    return {
      ok: false,
      status: 400,
      error: {
        error: 'The selected target language is not in the Kenya-focused language list.',
        code: 'UNKNOWN_LANGUAGE',
      },
    };
  }

  if (sourceLanguageId === targetLanguageId) {
    return {
      ok: false,
      status: 400,
      error: {
        error: 'Source and target languages are the same. Choose a different language to translate into.',
        code: 'SAME_LANGUAGE',
      },
    };
  }

  const bridgeLanguage = LANGUAGE_BY_ID[requestedBridge];
  const validBridgeId =
    bridgeLanguage && bridgeLanguage.isBridge && bridgeLanguage.translationSupported
      ? bridgeLanguage.id
      : APP_CONFIG.defaultBridgeLanguageId;

  const evaluation = evaluateLanguagePair(sourceLanguageId, targetLanguageId, validBridgeId);
  if (!evaluation.supported || evaluation.route === 'unsupported') {
    return {
      ok: false,
      status: 422,
      error: {
        error: evaluation.reason,
        code: 'UNSUPPORTED_PAIR',
      },
    };
  }

  return {
    ok: true,
    data: {
      text: textResult.data,
      sourceLanguageId,
      targetLanguageId,
      bridgeLanguageId: evaluation.requiresBridge ? evaluation.recommendedBridgeId : null,
      route: evaluation.route,
    },
  };
}

export function validateSuggestionPayload(body: unknown): ValidationResult<SuggestionPayload> {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      status: 400,
      error: { error: 'Invalid suggestion payload.', code: 'INVALID_INPUT' },
    };
  }

  const record = body as Record<string, unknown>;
  const category =
    typeof record.category === 'string' && VALID_SUGGESTION_CATEGORIES.has(record.category as SuggestionCategory)
      ? (record.category as SuggestionCategory)
      : null;

  if (!category) {
    return {
      ok: false,
      status: 400,
      error: { error: 'Please select a valid suggestion type.', code: 'INVALID_INPUT' },
    };
  }

  const languageName =
    typeof record.languageName === 'string' ? record.languageName.trim().slice(0, 80) : '';
  if (!languageName || languageName.length < 2) {
    return {
      ok: false,
      status: 400,
      error: { error: 'Please enter the language name (at least 2 characters).', code: 'INVALID_INPUT' },
    };
  }

  const description =
    typeof record.description === 'string' ? record.description.trim().slice(0, 1000) : '';
  if (!description || description.length < 8) {
    return {
      ok: false,
      status: 400,
      error: {
        error: 'Please share a brief note (at least 8 characters) without personal information.',
        code: 'INVALID_INPUT',
      },
    };
  }

  const alternativeName =
    typeof record.alternativeName === 'string' && record.alternativeName.trim()
      ? record.alternativeName.trim().slice(0, 120)
      : undefined;

  const sourceLanguageId =
    typeof record.sourceLanguageId === 'string' && LANGUAGE_BY_ID[record.sourceLanguageId]
      ? record.sourceLanguageId
      : undefined;

  const targetLanguageId =
    typeof record.targetLanguageId === 'string' && LANGUAGE_BY_ID[record.targetLanguageId]
      ? record.targetLanguageId
      : undefined;

  return {
    ok: true,
    data: {
      category,
      languageName,
      alternativeName,
      sourceLanguageId,
      targetLanguageId,
      description,
    },
  };
}
