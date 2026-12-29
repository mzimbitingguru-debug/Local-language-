import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_CONFIG } from './src/config/app.ts';
import { getActiveProvider } from './server/providers/index.ts';
import { DEMO_VERIFIED_PHRASES } from './server/providers/demoProvider.ts';
import {
  validateDetectRequest,
  validateSuggestionPayload,
  validateTranslateRequest,
} from './server/validation.ts';
import type { SuggestionPayload } from './src/types/translation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Lightweight in-memory suggestion store (no PII, no translation text logs)
interface StoredSuggestion extends SuggestionPayload {
  id: string;
  receivedAt: string;
}
const MAX_STORED_SUGGESTIONS = 250;
const recentSuggestions: StoredSuggestion[] = [];

// Lightweight in-memory per-IP rate limiter for API routes
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 45;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request, res: Response, next: NextFunction): void {
  const clientKey = req.ip || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(clientKey);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    next();
    return;
  }
  bucket.count += 1;
  if (bucket.count > MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      error: 'Too many requests in a short time. Please pause for a moment and try again.',
      code: 'RATE_LIMITED',
    });
    return;
  }
  next();
}

// Periodically prune expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets.entries()) {
    if (now >= bucket.resetAt) rateBuckets.delete(key);
  }
}, RATE_WINDOW_MS).unref();

function formatProviderErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : '';
  const lower = raw.toLowerCase();

  if (lower.includes('not configured') || lower.includes('api key')) {
    return {
      status: 503,
      message: 'The translation provider is not configured on the server yet. Please check server settings.',
    };
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'The translation provider is temporarily busy or has reached its usage limit. Please try again later.',
    };
  }
  if (lower.includes('403') || lower.includes('permission_denied')) {
    return {
      status: 502,
      message: 'The translation provider declined the request. Please verify server credentials.',
    };
  }
  if (lower.includes('timeout') || lower.includes('econnreset') || lower.includes('enotfound')) {
    return {
      status: 504,
      message: 'Unable to reach the translation provider right now. Check your connection and try again.',
    };
  }
  return {
    status: 502,
    message: 'Something went wrong while contacting the translation provider. Please try again.',
  };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Basic security headers (no X-Frame-Options so iframe preview works smoothly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const provider = getActiveProvider();
    res.json({
      status: 'ok',
      appName: APP_CONFIG.name,
      mode: provider.mode,
      providerId: provider.id,
      configured: provider.isConfigured(),
    });
  });

  app.get('/api/config', (_req, res) => {
    const provider = getActiveProvider();
    res.json({
      appName: APP_CONFIG.name,
      maxInputLength: APP_CONFIG.maxInputLength,
      longTextWarningThreshold: APP_CONFIG.longTextWarningThreshold,
      capabilities: provider.getCapabilities(),
      demoSamplePhrases:
        provider.mode === 'demo'
          ? DEMO_VERIFIED_PHRASES.map((entry) => ({
              id: entry.id,
              forms: entry.forms,
            }))
          : [],
      suggestionCount: recentSuggestions.length,
    });
  });

  app.post('/api/detect', checkRateLimit, async (req, res) => {
    const validation = validateDetectRequest(req.body);
    if (!validation.ok) {
      res.status(validation.status).json(validation.error);
      return;
    }

    const provider = getActiveProvider();
    if (!provider.isConfigured()) {
      res.status(503).json({
        error: 'The configured language detection provider is missing server credentials.',
        code: 'PROVIDER_ERROR',
      });
      return;
    }

    try {
      const result = await provider.detectLanguage(
        validation.data.text,
        validation.data.candidateLanguageIds,
      );
      res.json(result);
    } catch (err) {
      const mapped = formatProviderErrorMessage(err);
      res.status(mapped.status).json({
        error: mapped.message,
        code: 'PROVIDER_ERROR',
      });
    }
  });

  app.post('/api/translate', checkRateLimit, async (req, res) => {
    const validation = validateTranslateRequest(req.body);
    if (!validation.ok) {
      res.status(validation.status).json(validation.error);
      return;
    }

    const provider = getActiveProvider();
    if (!provider.isConfigured()) {
      res.status(503).json({
        error: 'The configured translation provider is missing server credentials.',
        code: 'PROVIDER_ERROR',
      });
      return;
    }

    try {
      const result = await provider.translateText(validation.data);
      res.json(result);
    } catch (err) {
      const mapped = formatProviderErrorMessage(err);
      res.status(mapped.status).json({
        error: mapped.message,
        code: 'PROVIDER_ERROR',
      });
    }
  });

  // Anonymous community suggestion endpoint (no PII, never logs submitted translation text)
  app.post('/api/suggestions', checkRateLimit, (req, res) => {
    const validation = validateSuggestionPayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json(validation.error);
      return;
    }

    const entry: StoredSuggestion = {
      id: `sug_${crypto.randomUUID().slice(0, 8)}`,
      receivedAt: new Date().toISOString(),
      ...validation.data,
    };

    if (recentSuggestions.length >= MAX_STORED_SUGGESTIONS) {
      recentSuggestions.shift();
    }
    recentSuggestions.push(entry);

    res.status(201).json({
      id: entry.id,
      category: entry.category,
      receivedAt: entry.receivedAt,
      message:
        'Thank you. Your anonymous suggestion has been recorded for this session without personal details. You can also download a copy to share with maintainers.',
    });
  });

  // Reject unknown API routes with JSON 404
  app.all('/api/*', (_req, res) => {
    res.status(404).json({
      error: 'API route not found.',
      code: 'NOT_FOUND',
    });
  });

  // JSON parse / middleware error handler (never leaks raw stack traces or submitted text)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({
        error: 'Invalid JSON request body.',
        code: 'INVALID_INPUT',
      });
      return;
    }
    res.status(500).json({
      error: 'An unexpected server error occurred.',
      code: 'PROVIDER_ERROR',
    });
  });

  const distDir = path.resolve(__dirname, isProduction ? '.' : 'dist');
  const indexHtmlPath = path.join(distDir, 'index.html');
  const useStaticDist = isProduction && fs.existsSync(indexHtmlPath);

  if (useStaticDist) {
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.sendFile(indexHtmlPath);
    });
  } else {
    // Disable Vite HMR WebSocket inside Express middleware mode (proxy/iframe does not expose port 24678)
    process.env.DISABLE_HMR ??= 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    const provider = getActiveProvider();
    console.log(
      `${APP_CONFIG.name} server listening on http://0.0.0.0:${PORT} (mode: ${provider.mode}, provider: ${provider.id})`,
    );
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
