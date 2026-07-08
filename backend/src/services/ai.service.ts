import { GoogleGenerativeAI, type GenerativeModel } from '@google/generative-ai';
import { config, isAiConfigured } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { buildBatchPrompt, buildSystemInstruction } from './prompt.js';

let cachedModel: GenerativeModel | null = null;

function getModel(): GenerativeModel {
  if (cachedModel) return cachedModel;
  const client = new GoogleGenerativeAI(config.gemini.apiKey);
  cachedModel = client.getGenerativeModel({
    model: config.gemini.model,
    systemInstruction: buildSystemInstruction(),
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  });
  return cachedModel;
}

/** Pull the first JSON object out of a model response, tolerating stray fences/text. */
function extractRecords(text: string): unknown[] {
  const cleaned = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  let jsonText = cleaned;

  if (!jsonText.startsWith('{') && !jsonText.startsWith('[')) {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1) jsonText = cleaned.slice(start, end + 1);
  }

  const parsed = JSON.parse(jsonText);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.records)) return parsed.records;
  throw new Error('Model response did not contain a records array.');
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Map a single batch of rows via Gemini, retrying transient failures with
 * exponential backoff. Returns raw (un-normalized) record objects aligned to
 * the input order. Throws only after all retries are exhausted.
 */
export async function mapBatchWithAi(rows: Record<string, string>[]): Promise<unknown[]> {
  if (!isAiConfigured()) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const model = getModel();
  const prompt = buildBatchPrompt(rows);
  const maxRetries = config.import.maxRetries;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      const result = await model.generateContent(prompt);
      const records = extractRecords(result.response.text());
      if (!Array.isArray(records)) throw new Error('Non-array records field.');
      return records;
    } catch (error) {
      lastError = error;
      logger.warn('AI batch attempt failed', {
        attempt,
        maxRetries,
        rows: rows.length,
        error: error instanceof Error ? error.message : String(error),
      });
      if (attempt < maxRetries) {
        await sleep(2 ** attempt * 400); // 0.8s, 1.6s, 3.2s ...
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('AI batch failed.');
}

export { isAiConfigured };
