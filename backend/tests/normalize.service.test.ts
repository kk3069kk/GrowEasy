import { describe, expect, it } from 'vitest';
import { normalizeRecord } from '../src/services/normalize.service.js';

describe('normalizeRecord', () => {
  it('keeps a valid record with email', () => {
    const { record, skipReason } = normalizeRecord({
      name: 'John Doe',
      email: 'john@example.com',
      crm_status: 'GOOD_LEAD_FOLLOW_UP',
    });
    expect(skipReason).toBeUndefined();
    expect(record.name).toBe('John Doe');
    expect(record.email).toBe('john@example.com');
    expect(record.crm_status).toBe('GOOD_LEAD_FOLLOW_UP');
  });

  it('skips records without email or mobile (rule #7)', () => {
    const { skipReason } = normalizeRecord({ name: 'No Contact' });
    expect(skipReason).toMatch(/neither an email nor a mobile/i);
  });

  it('keeps a record that only has a mobile number', () => {
    const { record, skipReason } = normalizeRecord({
      name: 'Mobile Only',
      mobile_without_country_code: '9876543210',
    });
    expect(skipReason).toBeUndefined();
    expect(record.mobile_without_country_code).toBe('9876543210');
  });

  it('blanks out an invalid crm_status (rule #1)', () => {
    const { record } = normalizeRecord({
      email: 'a@b.com',
      crm_status: 'SOMETHING_ELSE',
    });
    expect(record.crm_status).toBe('');
  });

  it('normalizes a loosely-formatted crm_status', () => {
    const { record } = normalizeRecord({
      email: 'a@b.com',
      crm_status: 'sale-done',
    });
    expect(record.crm_status).toBe('SALE_DONE');
  });

  it('blanks out an invalid data_source (rule #2)', () => {
    const { record } = normalizeRecord({ email: 'a@b.com', data_source: 'facebook' });
    expect(record.data_source).toBe('');
  });

  it('accepts a valid data_source', () => {
    const { record } = normalizeRecord({ email: 'a@b.com', data_source: 'eden_park' });
    expect(record.data_source).toBe('eden_park');
  });

  it('clears an unparseable created_at (rule #3)', () => {
    const { record } = normalizeRecord({ email: 'a@b.com', created_at: 'not-a-date' });
    expect(record.created_at).toBe('');
  });

  it('keeps a parseable created_at', () => {
    const { record } = normalizeRecord({
      email: 'a@b.com',
      created_at: '2026-05-13 14:20:48',
    });
    expect(Number.isNaN(new Date(record.created_at).getTime())).toBe(false);
  });

  it('escapes newlines to keep a single CSV row (rule #6)', () => {
    const { record } = normalizeRecord({
      email: 'a@b.com',
      crm_note: 'line one\nline two',
    });
    expect(record.crm_note).toBe('line one\\nline two');
  });
});
