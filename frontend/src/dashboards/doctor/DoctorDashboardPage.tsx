import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';

/**
 * Doctor Dashboard Placeholder.
 * TODO(Phase 3 & Phase 4): Connect incoming patient requests, nurse assignment overview,
 * and authorised patient medical record sections.
 */
export function DoctorDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Doctor Dashboard"
        subtitle={ROLE_METADATA.DOCTOR.description}
        phaseLabel="Foundation Placeholder"
      />

      <div className="sc-grid-2">
        <Card title="Patient Roster & Requests" subtitle="Connections and single-nurse assignment">
          <PlaceholderSection
            title="Patient Management"
            description="Reserved for accepting or rejecting patient connection requests, viewing connected patients, and assigning one nurse per patient."
            phase="Phase 3"
            folderPath="frontend/src/features/patient-doctor-connections/"
            plannedItems={[
              'Incoming patient connection requests',
              'Active connected patients list',
              'Assign one nurse per patient',
            ]}
          />
        </Card>

        <Card title="Clinical Records & Special Access" subtitle="Normal and restricted medical records">
          <PlaceholderSection
            title="Medical Record Workspace"
            description="Reserved for creating and reviewing medical records for authorised patients and requesting time-limited access to restricted records."
            phase="Phase 4"
            folderPath="frontend/src/features/medical-records/"
            plannedItems={[
              'Add new patient medical records (NORMAL or RESTRICTED)',
              'View authorised patient records',
              'Submit time-limited restricted-record access requests',
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
