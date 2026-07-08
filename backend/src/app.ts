import cors, { type CorsOptions } from 'cors';
import express, { type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { config, isAiConfigured } from './config/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { importRouter } from './routes/import.routes.js';

/** Allow configured origins; permit no-origin requests (curl, health checks, server-to-server). */
function buildCorsOptions(): CorsOptions {
  const allowAll = config.corsOrigin.includes('*');
  return {
    origin(origin, callback) {
      if (allowAll || !origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/$/, '');
      callback(null, config.corsOrigin.includes(normalized));
    },
  };
}

export function createApp() {
  const app = express();

  // Render / Vercel run the app behind a proxy; needed for correct client IPs (rate limiting).
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: '1mb' }));

  // Throttle the (AI-cost-bearing) API to protect against abuse.
  app.use(
    '/api',
    rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.max,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: { message: 'Too many requests, please try again later.' } },
    }),
  );

  app.get('/', (_req: Request, res: Response) => {
    res.json({
      name: 'GrowEasy CSV Importer API',
      status: 'ok',
      docs: '/api/health',
    });
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: isAiConfigured(),
      model: config.gemini.model,
      time: new Date().toISOString(),
    });
  });

  app.use('/api', importRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
