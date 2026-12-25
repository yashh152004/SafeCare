import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { RADIATION_DEMO_THRESHOLDS } from '@/constants';
import { AddRadiationReadingPlaceholder } from '../components/AddRadiationReadingPlaceholder';

/**
 * Phase 5 Placeholder Page — Safety Officer Radiation Management (/safety-officer/radiation).
 * TODO(Phase 5): Implement reading entry form (POST /doses) and personnel exposure table.
 */
export function SafetyOfficerRadiationPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Radiation Management"
        subtitle="Record radiation readings for hospital staff and astronauts and monitor cumulative exposure."
        phaseLabel="Phase 5 Placeholder"
      />

      <Alert variant="warning" title="Project Demonstration Thresholds Only">
        Hospital Staff ({RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.periodLabel}): Amber{' '}
        {RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.amberMsv} mSv, Red{' '}
        {RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.redMsv} mSv. Astronauts (
        {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.periodLabel}): Amber{' '}
        {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.amberMsv} mSv, Red{' '}
        {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.redMsv} mSv. Totals and statuses are computed
        dynamically by the backend in Phase 5 and must not be used for real-world clearance
        decisions.
      </Alert>

      <AddRadiationReadingPlaceholder />

      <Card title="Recent Radiation Readings" subtitle="Stored in dose_readings table">
        <DataTablePlaceholder
          columns={['Person', 'Role', 'Amount (mSv)', 'Reading Date', 'Note']}
          emptyMessage="Recorded radiation readings will appear here once Phase 5 is implemented."
        />
      </Card>
    </div>
  );
}
