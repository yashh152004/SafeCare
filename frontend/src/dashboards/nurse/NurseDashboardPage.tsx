import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { Alert } from '@/components/feedback';
import { ROLE_METADATA } from '@/constants';

/**
 * Nurse Dashboard Placeholder.
 * TODO(Phase 3 & Phase 4): Display assigned patients and normal medical record sections.
 */
export function NurseDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Nurse Dashboard"
        subtitle={ROLE_METADATA.NURSE.description}
        phaseLabel="Foundation Placeholder"
      />

      <Alert variant="info" title="Access Scope Policy">
        Nurses can view normal medical records of explicitly assigned patients only. Restricted
        medical records are blocked on the backend and cannot be accessed by nurses.
      </Alert>

      <div className="sc-grid-2">
        <Card title="Assigned Patients" subtitle="Doctor-assigned care list">
          <PlaceholderSection
            title="Assigned Patients Directory"
            description="Reserved for listing patients assigned to this nurse by an authorised doctor."
            phase="Phase 3"
            folderPath="frontend/src/features/patient-doctor-connections/"
            plannedItems={['View assigned patients and supervising doctor details']}
          />
        </Card>

        <Card title="Normal Medical Records" subtitle="Authorised read-only clinical records">
          <PlaceholderSection
            title="Normal Records View"
            description="Reserved for reviewing normal medical records of assigned patients. Restricted records are excluded and enforced by the backend."
            phase="Phase 4"
            folderPath="frontend/src/features/medical-records/"
            plannedItems={['Filter and inspect normal records for assigned patients']}
          />
        </Card>
      </div>
    </div>
  );
}
