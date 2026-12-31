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
      className="sc-chart"
      role="img"
      aria-label={`Dose by month: ${months.map((m) => `${m.label} ${m.total} mSv`).join(', ')}`}
    >
      {months.map((m) => (
        <div key={m.key} className="sc-chart__col">
          <div>{m.total > 0 ? m.total : ''}</div>
          <div className="sc-chart__bar" style={{ height: (m.total / highest) * 130 }} />
          <div>{m.label}</div>
        </div>
      ))}
    </div>
  );
}
