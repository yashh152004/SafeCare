import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function SafetyOfficerDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Safety Officer Dashboard"
        subtitle={ROLE_METADATA.SAFETY_OFFICER.description}
        phaseLabel="SAFETY_OFFICER Workspace"
      />

      <DashboardProfileSummary />

      <Alert variant="warning" title="Demonstration Threshold Notice">
        Radiation thresholds in SafeCare Space are project demonstration values calculated
        dynamically by the backend in Phase 5 and must not be used for real-world clearance
        decisions.
      </Alert>

      <div className="sc-grid-2">
        <Card title="Radiation Management" subtitle="Record dose readings">
          <PlaceholderSection
            title="Radiation Readings"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
          />
        </Card>

        <Card title="Exposure Summary" subtitle="Cumulative status across personnel">
          <PlaceholderSection
            title="Exposure Summary"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 5"
            folderPath="frontend/src/features/radiation-safety/"
          />
        </Card>
      </div>
    </div>
  );
}
