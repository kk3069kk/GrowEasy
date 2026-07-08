import Papa from 'papaparse';
import { CRM_FIELDS, type CrmRecord } from './types';

/** Serialize CRM records into a CSV string using the canonical field order. */
export function recordsToCsv(records: CrmRecord[]): string {
  return Papa.unparse({
    fields: [...CRM_FIELDS],
    data: records.map((r) => CRM_FIELDS.map((f) => r[f] ?? '')),
  });
}

/** Trigger a browser download of the given CRM records as a CSV file. */
export function downloadRecordsCsv(records: CrmRecord[], fileName = 'groweasy-crm.csv'): void {
  const csv = recordsToCsv(records);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
