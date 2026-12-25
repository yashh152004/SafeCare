import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function AstronautDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Astronaut Dashboard"
        subtitle={ROLE_METADATA.ASTRONAUT.description}
        phaseLabel="ASTRONAUT Workspace"
      />

      <DashboardProfileSummary />

      <Alert variant="info" title="Career Exposure Tracking Scope">
        Astronaut career radiation totals and demonstration safety colour status will be calculated
        dynamically by the backend in Phase 5.
      </Alert>

      <div className="sc-grid-2">
        <Card title="Career Exposure Status" subtitle="Cumulative career total">
          <PlaceholderSection
            title="Career Radiation Overview"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
          />
        </Card>

        <Card title="My Radiation History" subtitle="Personal mission readings">
          <PlaceholderSection
            title="Personal Dose Readings"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
          />
        </Card>
      </div>
    </div>
  );
}
