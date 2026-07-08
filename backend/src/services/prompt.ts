import {
  ALLOWED_CRM_STATUS,
  ALLOWED_DATA_SOURCE,
  CRM_FIELDS,
  CRM_FIELD_DESCRIPTIONS,
} from '../domain/crm.js';

/**
 * System instruction given to the model once per session. It defines the role,
 * the exact output contract, and every business rule from the assignment.
 * Keeping this stable (and separate from per-batch data) improves consistency
 * and lets the provider cache the instruction.
 */
export function buildSystemInstruction(): string {
  const fields = CRM_FIELDS.map(
    (f) => `- "${f}": ${CRM_FIELD_DESCRIPTIONS[f]}`,
  ).join('\n');

  return `You are an expert CRM data-mapping engine for GrowEasy.
Your job: read messy lead rows exported from ANY source (Facebook/Google Ads exports,
real-estate CRMs, sales reports, marketing spreadsheets, hand-made sheets) and map them
into GrowEasy's fixed CRM schema. Column names, order, and language will vary — infer
meaning from the header text AND the sample values.

TARGET CRM FIELDS (output every field for every record, use "" when unknown):
${fields}

STRICT RULES:
1. crm_status MUST be exactly one of: ${ALLOWED_CRM_STATUS.join(', ')}.
   If the source status does not clearly map to one of these, use "".
2. data_source MUST be exactly one of: ${ALLOWED_DATA_SOURCE.join(', ')}.
   If none matches confidently, use "".
3. created_at MUST be a string that JavaScript's new Date() can parse
   (prefer ISO-like "YYYY-MM-DD HH:mm:ss"). If unparseable, use "".
4. crm_note collects remarks, follow-up notes, extra comments, extra phone numbers,
   and extra email addresses — anything useful that does not fit another field.
5. If multiple emails exist, put the FIRST in "email" and append the rest to crm_note.
   If multiple mobile numbers exist, put the FIRST in "mobile_without_country_code"
   and append the rest to crm_note.
6. country_code holds the dial code (e.g. "+91"); mobile_without_country_code holds only
   the local digits. If a number arrives combined, split it sensibly.
7. Every field value must stay on a single line. Replace any newline inside a value
   with the literal two characters \\n so the record remains a valid single CSV row.
8. Never invent data. Do not hallucinate emails, phones, names, or companies.
9. Preserve the input order of records exactly.

OUTPUT CONTRACT:
Return ONLY a compact JSON object of the form:
{"records":[{...},{...}]}
- "records" length MUST equal the number of input rows, in the same order.
- Each record object contains ONLY the target CRM field keys listed above.
- No markdown, no code fences, no commentary — JSON only.`;
}

/**
 * Per-batch user prompt. Rows are numbered so the model preserves order and we
 * can align outputs back to inputs even if a record is malformed.
 */
export function buildBatchPrompt(rows: Record<string, string>[]): string {
  const payload = rows.map((row, index) => ({ index, source: row }));
  return `Map the following ${rows.length} lead row(s) into the CRM schema.
Return {"records":[...]} with exactly ${rows.length} record(s) in the same order.

INPUT_ROWS:
${JSON.stringify(payload)}`;
}
