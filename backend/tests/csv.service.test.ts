import { describe, expect, it } from 'vitest';
import { chunk, parseCsv } from '../src/services/csv.service.js';

describe('parseCsv', () => {
  it('parses headers and rows and trims values', () => {
    const csv = 'Name, Email\nJohn , john@x.com \nJane,jane@x.com';
    const { headers, rows } = parseCsv(csv);
    expect(headers).toEqual(['Name', 'Email']);
    expect(rows).toHaveLength(2);
    expect(rows[0].Name).toBe('John');
    expect(rows[0].Email).toBe('john@x.com');
  });

  it('drops fully empty rows', () => {
    const csv = 'a,b\n1,2\n,\n3,4';
    const { rows } = parseCsv(csv);
    expect(rows).toHaveLength(2);
  });

  it('throws on an empty file', () => {
    expect(() => parseCsv('   ')).toThrow();
  });

  it('supports arbitrary column names', () => {
    const csv = 'Lead Full Name,Contact Number\nAsha,9998887776';
    const { headers } = parseCsv(csv);
    expect(headers).toContain('Lead Full Name');
    expect(headers).toContain('Contact Number');
  });
});

describe('chunk', () => {
  it('splits into fixed-size batches', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('returns a single batch for non-positive size', () => {
    expect(chunk([1, 2, 3], 0)).toEqual([[1, 2, 3]]);
  });
});
