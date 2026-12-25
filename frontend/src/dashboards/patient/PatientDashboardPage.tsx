import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';

/**
 * Patient Dashboard Placeholder.
 * TODO(Phase 3 & Phase 4): Display active patient-doctor connections and personal medical records.
 */
export function PatientDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Patient Dashboard"
        subtitle={ROLE_METADATA.PATIENT.description}
        phaseLabel="Foundation Placeholder"
      />

      <div className="sc-grid-2">
        <Card title="Connected Healthcare Providers" subtitle="Approved doctors and pending requests">
          <PlaceholderSection
            title="Patient–Doctor Connections"
            description="Reserved for searching approved doctors, submitting connection requests, and viewing currently connected doctors."
            phase="Phase 3"
            folderPath="frontend/src/features/patient-doctor-connections/"
            plannedItems={[
              'Search directory of approved doctors',
              'Track pending, accepted, and rejected connection requests',
            ]}
          />
        </Card>

        <Card title="Personal Medical Records" subtitle="Authorised personal health history">
          <PlaceholderSection
            title="Medical Records Overview"
            description="Reserved for viewing personal medical records created by authorised doctors. Backend enforces strict ownership checks."
            phase="Phase 4"
            folderPath="frontend/src/features/medical-records/"
            plannedItems={[
              'List of personal medical records',
              'Read-only record detail view',
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
