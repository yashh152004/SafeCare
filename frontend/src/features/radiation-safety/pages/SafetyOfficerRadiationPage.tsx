import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { RADIATION_DEMO_THRESHOLDS } from '@/constants';
import { AddRadiationReadingPlaceholder } from '../components/AddRadiationReadingPlaceholder';

export function SafetyOfficerRadiationPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Radiation Management"
        subtitle="Record radiation readings for hospital staff and astronauts and monitor cumulative exposure."
      />

      <Alert variant="warning" title="Reference Exposure Thresholds">
        Hospital Staff ({RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.periodLabel}): Amber{' '}
        {RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.amberMsv} mSv, Red{' '}
        {RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF.redMsv} mSv. Astronauts (
        {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.periodLabel}): Amber{' '}
        {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.amberMsv} mSv, Red{' '}
        {RADIATION_DEMO_THRESHOLDS.ASTRONAUT.redMsv} mSv. Reference monitoring values only — do not
        use as a substitute for official regulatory or mission clearance.
      </Alert>

      <AddRadiationReadingPlaceholder />

      <Card title="Recent Radiation Readings">
        <DataTablePlaceholder
          columns={['Person', 'Role', 'Amount (mSv)', 'Reading Date', 'Note']}
          emptyMessage="No radiation readings have been recorded yet."
        />
      </Card>
    </div>
  );
}
