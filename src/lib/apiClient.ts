import type {
  ApiErrorPayload,
  DetectionResult,
  ProviderCapabilities,
  SuggestionPayload,
  SuggestionReceipt,
  TranslationResult,
} from '../types/translation.ts';

export interface DemoSamplePhrase {
  id: string;
  forms: Partial<Record<string, string>>;
}

export interface ServerConfigResponse {
  appName: string;
  maxInputLength: number;
  longTextWarningThreshold: number;
  capabilities: ProviderCapabilities;
  demoSamplePhrases: DemoSamplePhrase[];
  suggestionCount: number;
}

export class ApiRequestError extends Error {
  readonly code: ApiErrorPayload['code'] | 'NETWORK_ERROR' | 'OFFLINE';
  readonly status: number;

  constructor(
    message: string,
    code: ApiErrorPayload['code'] | 'NETWORK_ERROR' | 'OFFLINE',
    status = 0,
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.code = code;
    this.status = status;
  }
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new ApiRequestError(
      'You are offline right now. Reconnect to the internet to run detection or translation.',
      'OFFLINE',
      0,
    );
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError(
      'Could not reach the server. Check your internet connection and try again.',
      'NETWORK_ERROR',
      0,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Response had non-JSON body
  }

  if (!response.ok) {
    const errPayload = body as Partial<ApiErrorPayload> | null;
    throw new ApiRequestError(
      errPayload?.error || 'The request could not be completed. Please try again.',
      errPayload?.code || 'PROVIDER_ERROR',
      response.status,
    );
  }

  return body as T;
}

export function fetchServerConfig(): Promise<ServerConfigResponse> {
  return requestJson<ServerConfigResponse>('/api/config', { method: 'GET' });
}

export function detectLanguageApi(text: string): Promise<DetectionResult> {
  return requestJson<DetectionResult>('/api/detect', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

export function translateTextApi(params: {
  text: string;
  sourceLanguageId: string;
  targetLanguageId: string;
  bridgeLanguageId: string;
}): Promise<TranslationResult> {
  return requestJson<TranslationResult>('/api/translate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function submitSuggestionApi(payload: SuggestionPayload): Promise<SuggestionReceipt> {
  return requestJson<SuggestionReceipt>('/api/suggestions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
