import Papa from 'papaparse';
import type { CsvPreview } from './types';

export class CsvError extends Error {}

/**
 * Parse a CSV file in the browser for the local preview step. No AI runs here —
 * this only shows the user what they uploaded before they confirm the import.
 * We cap the number of preview rows to keep the UI responsive for large files.
 */
export function parseCsvPreview(file: File, previewLimit = 200): Promise<CsvPreview> {
  return new Promise((resolve, reject) => {
    let total = 0;
    const rows: Record<string, string>[] = [];
    let headers: string[] = [];

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim(),
      step: (result, parser) => {
        const row = result.data;
        const hasValue = Object.values(row).some(
          (v) => v != null && String(v).trim() !== '',
        );
        if (!hasValue) return;
        total += 1;
        if (rows.length < previewLimit) rows.push(row);
        if (headers.length === 0 && result.meta.fields) {
          headers = result.meta.fields.map((h) => h.trim()).filter(Boolean);
        }
        // Stop reading the whole file once we have enough for a preview + a count.
        // We still let it run to count all rows; comment out next line to hard-cap.
        void parser;
      },
      complete: () => {
        if (headers.length === 0) {
          reject(new CsvError('The CSV file has no valid header row.'));
          return;
        }
        if (total === 0) {
          reject(new CsvError('The CSV file has no data rows.'));
          return;
        }
        resolve({ headers, rows, totalRows: total });
      },
      error: (err) => reject(new CsvError(err.message)),
    });
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
