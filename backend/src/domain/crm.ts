import { z } from 'zod';

/**
 * The canonical GrowEasy CRM fields the AI must map arbitrary CSV columns into.
 * Order here is also the order used when rendering / exporting records.
 */
export const CRM_FIELDS = [
  'created_at',
  'name',
  'email',
  'country_code',
  'mobile_without_country_code',
  'company',
  'city',
  'state',
  'country',
  'lead_owner',
  'crm_status',
  'crm_note',
  'data_source',
  'possession_time',
  'description',
] as const;

export type CrmField = (typeof CRM_FIELDS)[number];

/** Human-readable descriptions used to guide the AI prompt. */
export const CRM_FIELD_DESCRIPTIONS: Record<CrmField, string> = {
  created_at: 'Lead creation date/time, must be parseable by JavaScript new Date().',
  name: 'Lead full name.',
  email: 'Primary email address.',
  country_code: 'Dial country code, e.g. +91.',
  mobile_without_country_code: 'Mobile number digits without the country code.',
  company: 'Company name.',
  city: 'City.',
  state: 'State / province.',
  country: 'Country.',
  lead_owner: 'Lead owner (usually an email or agent name).',
  crm_status: 'Lead status. Must be one of the allowed status values.',
  crm_note: 'Notes, remarks, follow-ups, extra emails/phones, or anything that does not fit elsewhere.',
  data_source: 'Source of the lead. Must be one of the allowed data source values or blank.',
  possession_time: 'Property possession time.',
  description: 'Additional free-form description.',
};

/** Allowed CRM status values (rule #1). */
export const ALLOWED_CRM_STATUS = [
  'GOOD_LEAD_FOLLOW_UP',
  'DID_NOT_CONNECT',
  'BAD_LEAD',
  'SALE_DONE',
] as const;

/** Allowed data source values (rule #2). */
export const ALLOWED_DATA_SOURCE = [
  'leads_on_demand',
  'meridian_tower',
  'eden_park',
  'varah_swamy',
  'sarjapur_plots',
] as const;

/**
 * Zod schema describing a single CRM record returned by the AI.
 * Every field is a string; unknown values are represented by an empty string.
 * We intentionally keep validation lenient (coerce to string / blank invalid
 * enums) so a single bad field never discards an otherwise usable record.
 */
export const crmRecordSchema = z
  .object({
    created_at: z.string().default(''),
    name: z.string().default(''),
    email: z.string().default(''),
    country_code: z.string().default(''),
    mobile_without_country_code: z.string().default(''),
    company: z.string().default(''),
    city: z.string().default(''),
    state: z.string().default(''),
    country: z.string().default(''),
    lead_owner: z.string().default(''),
    crm_status: z.string().default(''),
    crm_note: z.string().default(''),
    data_source: z.string().default(''),
    possession_time: z.string().default(''),
    description: z.string().default(''),
  })
  .partial();

export type CrmRecord = Record<CrmField, string>;

/** A record that failed validation and was skipped, with the reason. */
export interface SkippedRecord {
  row: number;
  reason: string;
  data: Record<string, unknown>;
}

export interface ImportResult {
  records: CrmRecord[];
  skipped: SkippedRecord[];
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
  batches: number;
  aiUsed: boolean;
  aiFallbackBatches: number;
}
