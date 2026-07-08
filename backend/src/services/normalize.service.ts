import {
  ALLOWED_CRM_STATUS,
  ALLOWED_DATA_SOURCE,
  CRM_FIELDS,
  crmRecordSchema,
  type CrmField,
  type CrmRecord,
} from '../domain/crm.js';

/** Build an empty CRM record with every field present as a blank string. */
export function emptyRecord(): CrmRecord {
  return CRM_FIELDS.reduce((acc, field) => {
    acc[field] = '';
    return acc;
  }, {} as CrmRecord);
}

/** Replace real newlines with the literal escape sequence so the record stays a single CSV row (rule #6). */
function escapeNewlines(value: string): string {
  return value.replace(/\r\n|\r|\n/g, '\\n');
}

/** Coerce whatever the AI returned for a single field into a clean string. */
function toStringValue(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return String(value).trim();
}

/**
 * Normalize a raw AI object into a validated CRM record and decide whether it
 * must be skipped. This is a deterministic safety net that enforces the
 * business rules regardless of what the model produced.
 */
export function normalizeRecord(raw: unknown): { record: CrmRecord; skipReason?: string } {
  const parsed = crmRecordSchema.safeParse(raw ?? {});
  const source = parsed.success ? parsed.data : {};

  const record = emptyRecord();
  for (const field of CRM_FIELDS) {
    record[field] = toStringValue((source as Record<string, unknown>)[field]);
  }

  // Rule #1 — enforce allowed CRM status; blank out anything invalid.
  if (record.crm_status && !ALLOWED_CRM_STATUS.includes(record.crm_status as never)) {
    const upper = record.crm_status.toUpperCase().replace(/[\s-]+/g, '_');
    record.crm_status = ALLOWED_CRM_STATUS.includes(upper as never) ? upper : '';
  }

  // Rule #2 — enforce allowed data source; blank out anything invalid.
  if (record.data_source && !ALLOWED_DATA_SOURCE.includes(record.data_source as never)) {
    const lower = record.data_source.toLowerCase().replace(/[\s-]+/g, '_');
    record.data_source = ALLOWED_DATA_SOURCE.includes(lower as never) ? lower : '';
  }

  // Rule #3 — created_at must be parseable by new Date(); drop it if not.
  if (record.created_at) {
    const ts = new Date(record.created_at);
    if (Number.isNaN(ts.getTime())) {
      record.created_at = '';
    }
  }

  // Rule #6 — keep every field on a single CSV row.
  for (const field of CRM_FIELDS) {
    record[field] = escapeNewlines(record[field]);
  }

  // Rule #7 — skip records with neither an email nor a mobile number.
  const hasEmail = record.email.trim() !== '';
  const hasMobile = record.mobile_without_country_code.replace(/\D/g, '') !== '';
  if (!hasEmail && !hasMobile) {
    return { record, skipReason: 'Record has neither an email nor a mobile number.' };
  }

  return { record };
}

export function fieldList(): readonly CrmField[] {
  return CRM_FIELDS;
}
