import 'dotenv/config';

function num(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: num(process.env.PORT, 4000),
  corsOrigin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
  gemini: {
    apiKey: process.env.GEMINI_API_KEY ?? '',
    model: process.env.GEMINI_MODEL ?? 'gemini-2.5-flash',
  },
  import: {
    batchSize: num(process.env.AI_BATCH_SIZE, 25),
    maxUploadBytes: num(process.env.MAX_UPLOAD_MB, 5) * 1024 * 1024,
    maxRetries: num(process.env.AI_MAX_RETRIES, 3),
  },
  rateLimit: {
    windowMs: num(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    max: num(process.env.RATE_LIMIT_MAX, 60),
  },
} as const;

export const isProduction = (): boolean => config.nodeEnv === 'production';
export const isAiConfigured = (): boolean => Boolean(config.gemini.apiKey);
