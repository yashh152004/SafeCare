import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function NurseDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Nurse Dashboard"
        subtitle={ROLE_METADATA.NURSE.description}
        phaseLabel="NURSE Workspace"
      />

      <DashboardProfileSummary />

      <Alert variant="info" title="Access Scope Policy">
        Nurses can view normal medical records of explicitly assigned patients only. Restricted
        medical records remain inaccessible and are enforced on the backend.
      </Alert>

      <div className="sc-grid-2">
        <Card title="Assigned Patients" subtitle="Doctor-assigned care roster">
          <PlaceholderSection
            title="Assigned Patients"
            description="Your dashboard is ready. This module will be available when its development phase is completed."
            phase="Phase 3"
            folderPath="frontend/src/features/patient-doctor-connections/"
          />
        </Card>

        <Card title="Normal Medical Records" subtitle="Authorised read-only clinical records">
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
