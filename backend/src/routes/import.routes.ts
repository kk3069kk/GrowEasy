import { Router, type NextFunction, type Request, type Response } from 'express';
import { importCsv } from '../controllers/import.controller.js';
import { uploadCsv } from '../middleware/upload.js';

/** Wrap async handlers so rejected promises reach the error middleware. */
function asyncHandler(
  fn: (req: Request, res: Response) => Promise<void>,
): (req: Request, res: Response, next: NextFunction) => void {
  return (req, res, next) => fn(req, res).catch(next);
}

export const importRouter = Router();

importRouter.post('/import', uploadCsv, asyncHandler(importCsv));
