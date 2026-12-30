import { RADIATION_DEMO_THRESHOLDS } from '@/constants';
import type { RadiationStatus } from '@/types';

/** Shows where a 12-month total sits against the warning and over-limit marks. */
export function DoseMeter({ total, status }: { total: number; status: RadiationStatus }) {
  const { amberMsv, redMsv } = RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF;
  const end = Math.max(redMsv * 1.25, total);
  const at = (value: number) => `${(value / end) * 100}%`;

  return (
    <div
      className="sc-meter"
      role="img"
      aria-label={`${total} mSv. Warning at ${amberMsv}, over limit at ${redMsv}.`}
    >
      <div className={`sc-meter__fill sc-meter__fill--${status}`} style={{ width: at(total) }} />
      <div className="sc-meter__mark" style={{ left: at(amberMsv) }}>
        <span>{amberMsv} warning</span>
      </div>
      <div className="sc-meter__mark" style={{ left: at(redMsv) }}>
        <span>{redMsv} limit</span>
      </div>
    </div>
  );
}
