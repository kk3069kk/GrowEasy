import { CRM_FIELDS, type CrmField, type CrmRecord } from '../domain/crm.js';
import { emptyRecord } from './normalize.service.js';

/**
 * Header synonyms used by the deterministic fallback mapper. This runs when the
 * AI provider is not configured, or when an AI batch permanently fails after all
 * retries — so the importer degrades gracefully instead of losing rows.
 */
const SYNONYMS: Record<CrmField, string[]> = {
  created_at: ['created_at', 'created', 'date', 'created date', 'timestamp', 'lead date', 'date created'],
  name: ['name', 'full name', 'lead name', 'customer name', 'contact name', 'first name'],
  email: ['email', 'email address', 'e-mail', 'mail', 'primary email'],
  country_code: ['country_code', 'country code', 'dial code', 'code'],
  mobile_without_country_code: ['mobile', 'phone', 'phone number', 'mobile number', 'contact', 'contact number', 'number', 'cell'],
  company: ['company', 'company name', 'organisation', 'organization', 'business'],
  city: ['city', 'town'],
  state: ['state', 'province', 'region'],
  country: ['country', 'nation'],
  lead_owner: ['lead_owner', 'lead owner', 'owner', 'assigned to', 'agent'],
  crm_status: ['crm_status', 'status', 'lead status', 'stage'],
  crm_note: ['crm_note', 'note', 'notes', 'remark', 'remarks', 'comment', 'comments'],
  data_source: ['data_source', 'source', 'lead source', 'channel'],
  possession_time: ['possession_time', 'possession', 'possession time'],
  description: ['description', 'desc', 'details', 'additional info'],
};

function findKey(row: Record<string, string>, field: CrmField): string {
  const keys = Object.keys(row);
  const wanted = SYNONYMS[field];
  for (const key of keys) {
    const norm = key.toLowerCase().trim();
    if (wanted.includes(norm)) return row[key] ?? '';
  }
  // Loose contains match as a second pass.
  for (const key of keys) {
    const norm = key.toLowerCase().trim();
    if (wanted.some((w) => norm.includes(w))) return row[key] ?? '';
  }
  return '';
}

/** Best-effort, dependency-free mapping of a single raw row to CRM fields. */
export function heuristicMap(row: Record<string, string>): CrmRecord {
  const record = emptyRecord();
  for (const field of CRM_FIELDS) {
    record[field] = findKey(row, field);
  }

  // Split a combined "+91 98765..." style number when country_code is absent.
  if (!record.country_code && record.mobile_without_country_code) {
    const match = record.mobile_without_country_code.match(/^\s*(\+\d{1,4})[\s-]?(\d[\d\s-]+)$/);
    if (match) {
      record.country_code = match[1];
      record.mobile_without_country_code = match[2].replace(/\D/g, '');
    }
  }
  return record;
}

export function heuristicMapBatch(rows: Record<string, string>[]): CrmRecord[] {
  return rows.map(heuristicMap);
}
