import multer from 'multer';
import { config } from '../config/index.js';
import { BadRequestError } from '../utils/errors.js';

/**
 * In-memory upload handler. We keep the file in memory (small CSVs, max 5MB) and
 * only accept a single field named "file" with a CSV mime/extension.
 */
export const uploadCsv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.import.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.mimetype === 'application/csv' ||
      file.mimetype === 'text/plain' ||
      file.originalname.toLowerCase().endsWith('.csv');
    if (!isCsv) {
      cb(new BadRequestError('Only .csv files are supported.'));
      return;
    }
    cb(null, true);
  },
}).single('file');
