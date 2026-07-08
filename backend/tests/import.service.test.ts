import { describe, expect, it } from 'vitest';
import { runImport } from '../src/services/import.service.js';

describe('runImport (heuristic mode)', () => {
  it('maps arbitrary headers into CRM fields and reports totals', async () => {
    const csv = [
      'Full Name,E-mail,Phone Number,Company Name,Lead Status',
      'John Doe,john@example.com,+91 9876543210,GrowEasy,Good Lead Follow Up',
      'No Contact Person,,,SomeCo,',
    ].join('\n');

    const result = await runImport(csv, { useAi: false });

    expect(result.totalRows).toBe(2);
    expect(result.totalImported).toBe(1);
    expect(result.totalSkipped).toBe(1);
    expect(result.records[0].name).toBe('John Doe');
    expect(result.records[0].email).toBe('john@example.com');
    expect(result.records[0].country_code).toBe('+91');
    expect(result.records[0].mobile_without_country_code).toBe('9876543210');
    expect(result.skipped[0].reason).toMatch(/neither an email nor a mobile/i);
  });
});
