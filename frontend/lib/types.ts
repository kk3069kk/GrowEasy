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
export type CrmRecord = Record<CrmField, string>;

export interface SkippedRecord {
  row: number;
  reason: string;
  data: Record<string, unknown>;
}

export interface ImportResponse {
  records: CrmRecord[];
  skipped: SkippedRecord[];
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
  batches: number;
  aiUsed: boolean;
  aiFallbackBatches: number;
  fileName: string;
}

export interface CsvPreview {
  headers: string[];
  rows: Record<string, string>[];
  totalRows: number;
}
