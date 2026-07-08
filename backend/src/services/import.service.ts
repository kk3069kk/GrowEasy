import { config } from '../config/index.js';
import type { CrmRecord, ImportResult, SkippedRecord } from '../domain/crm.js';
import { logger } from '../utils/logger.js';
import { mapBatchWithAi, isAiConfigured } from './ai.service.js';
import { chunk, parseCsv } from './csv.service.js';
import { heuristicMapBatch } from './heuristic.service.js';
import { normalizeRecord } from './normalize.service.js';

export interface ImportOptions {
  /** Force the deterministic mapper instead of the AI (used by tests / when no key). */
  useAi?: boolean;
}

/**
 * Full import pipeline:
 *  1. Parse the CSV (no assumptions about columns).
 *  2. Split rows into batches.
 *  3. Map each batch with Gemini; fall back to the heuristic mapper if a batch
 *     permanently fails so no rows are silently lost.
 *  4. Deterministically normalize + validate every record and split into
 *     imported vs. skipped.
 */
export async function runImport(
  csv: string | Buffer,
  options: ImportOptions = {},
): Promise<ImportResult> {
  const useAi = options.useAi ?? isAiConfigured();
  const { rows } = parseCsv(csv);
  const batches = chunk(rows, config.import.batchSize);

  const records: CrmRecord[] = [];
  const skipped: SkippedRecord[] = [];
  let rowOffset = 0;
  let aiBatches = 0;
  let fallbackBatches = 0;

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex += 1) {
    const batchRows = batches[batchIndex];
    let mapped: unknown[];

    if (useAi) {
      try {
        mapped = await mapBatchWithAi(batchRows);
        aiBatches += 1;
      } catch (error) {
        fallbackBatches += 1;
        logger.error('AI batch failed after retries, using heuristic fallback', {
          batchIndex,
          error: error instanceof Error ? error.message : String(error),
        });
        mapped = heuristicMapBatch(batchRows);
      }
    } else {
      mapped = heuristicMapBatch(batchRows);
    }

    // Align AI output length with the input batch defensively.
    for (let i = 0; i < batchRows.length; i += 1) {
      const rowNumber = rowOffset + i + 1; // 1-based row number (excluding header)
      const raw = mapped[i] ?? {};
      const { record, skipReason } = normalizeRecord(raw);

      if (skipReason) {
        skipped.push({ row: rowNumber, reason: skipReason, data: batchRows[i] });
      } else {
        records.push(record);
      }
    }

    rowOffset += batchRows.length;
  }

  return {
    records,
    skipped,
    totalRows: rows.length,
    totalImported: records.length,
    totalSkipped: skipped.length,
    batches: batches.length,
    aiUsed: aiBatches > 0,
    aiFallbackBatches: fallbackBatches,
  };
}
