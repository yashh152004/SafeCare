import { describe, expect, it } from 'vitest';
import { monthlyTotals, toCsv } from '@/features/radiation-safety/exposure';

describe('Radiation helpers', () => {
  it('adds readings month by month for the last 12 months', () => {
    const months = monthlyTotals(
      [
        { amountMsv: 1.5, readingDate: '2026-12-01' },
        { amountMsv: 2, readingDate: '2026-12-20' },
        { amountMsv: 9, readingDate: '2025-01-05' },
      ],
      new Date(2026, 11, 29)
    );
    expect(months).toHaveLength(12);
    expect(months[0].key).toBe('2026-01');
    expect(months[11].total).toBe(3.5);
  });

  it('makes a CSV that a spreadsheet will not run as a formula', () => {
    expect(toCsv(['Note'], [['=1+1'], ['say "hi"']])).toBe('"Note"\r\n"\'=1+1"\r\n"say ""hi"""');
  });
});
