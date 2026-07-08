import type { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { HttpError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

/** Central error handler — converts known errors into consistent JSON responses. */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    res.status(status).json({ error: { message: err.message, code: err.code } });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: { message: err.message, details: err.details ?? undefined },
    });
    return;
  }

  logger.error('Unhandled error', {
    error: err instanceof Error ? err.message : String(err),
  });
  res.status(500).json({ error: { message: 'Internal server error.' } });
}

/** 404 handler for unknown routes. */
export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: { message: 'Route not found.' } });
}
