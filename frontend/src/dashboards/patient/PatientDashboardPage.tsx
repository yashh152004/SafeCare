import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function PatientDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Patient Dashboard"
        subtitle={ROLE_METADATA.PATIENT.description}
        phaseLabel="PATIENT Workspace"
      />

      <DashboardProfileSummary />

      <div className="sc-grid-2">
        <Card title="Find Doctors & Connections" subtitle="Approved doctors and connection requests">
          <PlaceholderSection
            title="Patient–Doctor Connections"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 3"
            folderPath="frontend/src/features/patient-doctor-connections/"
          />
        </Card>

        <Card title="Personal Medical Records" subtitle="Authorised personal health history">
          <PlaceholderSection
            title="Medical Records"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 4"
            folderPath="frontend/src/features/medical-records/"
          />
        </Card>
      </div>
    </div>
  );
}
