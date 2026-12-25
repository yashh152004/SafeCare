import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

/**
 * Phase 3 Placeholder Page — Doctor Search (/patient/doctors).
 * TODO(Phase 3): Search approved doctors and send connection requests.
 */
export function DoctorSearchPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Find Doctors"
        subtitle="Search approved doctors and send patient–doctor connection requests."
        phaseLabel="Phase 3 Placeholder"
      />

      <PlaceholderSection
        title="Doctor Search Bar & Filters"
        description="Reserved for searching active, three-admin-approved doctors. Patients may connect with multiple doctors."
        phase="Phase 3"
        folderPath="frontend/src/features/patient-doctor-connections/"
      />

      <Card title="Approved Doctors Directory">
        <DataTablePlaceholder
          columns={['Doctor Name', 'Licence Reference', 'Account Status', 'Action']}
          emptyMessage="Approved doctors will be listed here once Phase 3 endpoints are connected."
        />
      </Card>
    </div>
  );
}
