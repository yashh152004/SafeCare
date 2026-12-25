import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA } from '@/constants';

/**
 * Astronaut Dashboard Placeholder.
 * TODO(Phase 5): Fetch personal career radiation summary and readings via GET /doses/me.
 */
export function AstronautDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Astronaut Dashboard"
        subtitle={ROLE_METADATA.ASTRONAUT.description}
        phaseLabel="Foundation Placeholder"
      />

      <Alert variant="info" title="Career Exposure Tracking Scope">
        Astronaut exposure is tracked across the whole career using project demonstration thresholds
        (400 mSv Amber, 600 mSv Red). Calculations are performed dynamically by the backend.
      </Alert>

      <div className="sc-grid-2">
        <Card title="Career Exposure Status" subtitle="GET /doses/me summary placeholder">
          <PlaceholderSection
            title="Career Radiation Total & Status"
            description="Reserved for displaying your backend-computed cumulative career exposure in mSv and GREEN, AMBER, or RED status."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
            plannedItems={[
              'Cumulative career radiation total (mSv)',
              'Demonstration colour status indicator and clearance notice',
            ]}
          />
        </Card>

        <Card title="Personal Reading History" subtitle="Mission dose entries recorded by Safety Officers">
          <PlaceholderSection
            title="My Radiation Readings"
            description="Reserved for listing individual radiation readings recorded after missions. Read-only for authenticated users."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
            plannedItems={[
              'Chronological reading table (date, amount in mSv, notes)',
              'Strict personal scope enforced by backend endpoint /doses/me',
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
