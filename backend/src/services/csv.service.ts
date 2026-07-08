import Papa from 'papaparse';
import { BadRequestError } from '../utils/errors.js';

export interface ParsedCsv {
  /** Original detected header row. */
  headers: string[];
  /** Rows as objects keyed by header. */
  rows: Record<string, string>[];
}

/**
 * Parse a raw CSV buffer/string into structured rows.
 *
 * We do NOT assume any fixed column names — headers are taken verbatim from the
 * file so the AI layer can perform intelligent mapping later. Empty rows are
 * dropped, and values are trimmed for cleaner downstream prompts.
 */
export function parseCsv(input: string | Buffer): ParsedCsv {
  const text = typeof input === 'string' ? input : input.toString('utf-8');

  if (!text.trim()) {
    throw new BadRequestError('The uploaded CSV file is empty.');
  }

  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
    transform: (value) => (typeof value === 'string' ? value.trim() : value),
  });

  if (result.errors.length > 0) {
    // Papa still returns partial data on recoverable errors; only fail hard when
    // nothing usable came out.
    const fatal = result.data.length === 0;
    if (fatal) {
      throw new BadRequestError('Could not parse the CSV file.', {
        errors: result.errors.slice(0, 5),
      });
    }
  }

  const headers = (result.meta.fields ?? []).map((h) => h.trim()).filter(Boolean);

  if (headers.length === 0) {
    throw new BadRequestError('The CSV file does not contain a valid header row.');
  }

  // Drop rows where every value is blank.
  const rows = result.data.filter((row) =>
    Object.values(row).some((v) => v != null && String(v).trim() !== ''),
  );

  if (rows.length === 0) {
    throw new BadRequestError('The CSV file does not contain any data rows.');
  }

  return { headers, rows };
}

/** Split an array into fixed-size chunks (used for AI batching). */
export function chunk<T>(items: T[], size: number): T[][] {
  if (size <= 0) return [items];
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}
