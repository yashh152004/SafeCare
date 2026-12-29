import type { BadgeVariant } from '@/components/common';
import type { RadiationStatus } from '@/types';
import type { RadiationReadingItem } from './types';

/** The words shown beside each colour. */
export const STATUS_INFO: Record<RadiationStatus, { badge: BadgeVariant; label: string }> = {
  GREEN: { badge: 'success', label: 'Safe' },
  AMBER: { badge: 'warning', label: 'Warning' },
  RED: { badge: 'danger', label: 'Over limit' },
};

/** Worst first. */
export const STATUS_ORDER: RadiationStatus[] = ['RED', 'AMBER', 'GREEN'];

/** Total dose for each of the last 12 months, oldest first. */
export function monthlyTotals(
  readings: Pick<RadiationReadingItem, 'amountMsv' | 'readingDate'>[],
  today = new Date()
): { key: string; label: string; total: number }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const month = new Date(today.getFullYear(), today.getMonth() - 11 + i, 1);
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
    const total = readings
      .filter((r) => r.readingDate.startsWith(key))
      .reduce((sum, r) => sum + r.amountMsv, 0);
    return {
      key,
      label: month.toLocaleDateString('en-GB', { month: 'short' }),
      total: Number(total.toFixed(3)),
    };
  });
}

/** One CSV cell. A leading = + - @ is disarmed so a spreadsheet will not run it. */
function cell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(header: string[], rows: (string | number)[][]): string {
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}

export function downloadCsv(fileName: string, header: string[], rows: (string | number)[][]) {
  const blob = new Blob(['\uFEFF', toCsv(header, rows)], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}
