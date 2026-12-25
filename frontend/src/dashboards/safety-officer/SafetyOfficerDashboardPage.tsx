import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA } from '@/constants';

/**
 * Safety Officer Dashboard Placeholder.
 * TODO(Phase 5): Integrate radiation reading entry shortcuts and dynamic exposure summaries.
 */
export function SafetyOfficerDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Safety Officer Dashboard"
        subtitle={ROLE_METADATA.SAFETY_OFFICER.description}
        phaseLabel="Foundation Placeholder"
      />

      <Alert variant="warning" title="Demonstration Threshold Notice">
        Radiation thresholds used in SafeCare Space (Hospital Staff: 12-month 20/30 mSv; Astronaut:
        Career 400/600 mSv) are project demonstration values calculated dynamically by the backend.
        Do not use this prototype for real-world clinical duty or space mission clearance decisions.
      </Alert>

      <div className="sc-grid-2">
        <Card title="Record Radiation Readings" subtitle="POST /doses integration point">
          <PlaceholderSection
            title="Radiation Entry Module"
            description="Reserved for selecting a hospital staff member or astronaut and recording a validated positive dose reading in mSv."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
            plannedItems={[
              'Select registered staff member or astronaut',
              'Submit positive exposure reading (mSv), reading date, and optional note',
            ]}
          />
        </Card>

        <Card title="Cumulative Exposure Overview" subtitle="GET /doses/summary integration point">
          <PlaceholderSection
            title="Organisation Exposure Summary"
            description="Reserved for displaying backend-computed cumulative radiation totals and GREEN, AMBER, or RED status indicators across personnel."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
            plannedItems={[
              '12-month rolling totals for hospital staff',
              'Career cumulative totals for astronauts',
              'Dynamic GREEN / AMBER / RED demonstration status badges',
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
