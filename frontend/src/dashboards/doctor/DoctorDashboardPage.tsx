import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function DoctorDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Doctor Dashboard"
        subtitle={ROLE_METADATA.DOCTOR.description}
        phaseLabel="DOCTOR Workspace"
      />

      <DashboardProfileSummary />

      <div className="sc-grid-2">
        <Card title="My Patients & Nurse Assignment" subtitle="Patient requests and care roster">
          <PlaceholderSection
            title="Patient Management"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 3"
            folderPath="frontend/src/features/patient-doctor-connections/"
          />
        </Card>

        <Card title="Medical Records & Special Access" subtitle="Normal and restricted clinical records">
          <PlaceholderSection
            title="Medical Records Workspace"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 4"
            folderPath="frontend/src/features/medical-records/"
          />
        </Card>
      </div>
    </div>
  );
}
