import type { Request, Response } from 'express';
import { runImport } from '../services/import.service.js';
import { BadRequestError } from '../utils/errors.js';

/**
 * POST /api/import
 * Accepts a multipart CSV upload ("file"), runs the AI import pipeline, and
 * returns structured CRM records plus skip statistics.
 */
export async function importCsv(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    throw new BadRequestError('No CSV file was uploaded. Send it as form field "file".');
  }

  const result = await runImport(req.file.buffer);

  res.status(200).json({
    ...result,
    fileName: req.file.originalname,
  });
}
