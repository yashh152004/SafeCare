import { monthlyTotals } from '../exposure';
import type { RadiationReadingItem } from '../types';

interface Props {
  readings: Pick<RadiationReadingItem, 'amountMsv' | 'readingDate'>[];
}

/** A simple bar for each month. */
export function DoseChart({ readings }: Props) {
  const months = monthlyTotals(readings);
  const highest = Math.max(...months.map((m) => m.total), 1);

  return (
    <div
      role="img"
      aria-label={`Dose by month: ${months.map((m) => `${m.label} ${m.total} mSv`).join(', ')}`}
      style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 180 }}
    >
      {months.map((m) => (
        <div
          key={m.key}
          style={{ flex: 1, minWidth: 0, textAlign: 'center', fontSize: 'var(--font-size-xs)' }}
        >
          <div>{m.total > 0 ? m.total : ''}</div>
          <div
            style={{
              height: (m.total / highest) * 130,
              background: 'var(--color-navy-700)',
              borderRadius: '4px 4px 0 0',
            }}
          />
          <div>{m.label}</div>
        </div>
      ))}
    </div>
  );
}
