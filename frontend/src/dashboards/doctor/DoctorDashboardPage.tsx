import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { ConnectionSummaryCard } from '@/features/patient-doctor-connections';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function DoctorDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader title="Doctor Dashboard" subtitle={ROLE_METADATA.DOCTOR.description} />
      <DashboardProfileSummary />
      <div className="sc-grid-2">
        <ConnectionSummaryCard viewer="DOCTOR" />
        <Card title="Clinical Records" subtitle="Authorised patient records">
          <PlaceholderSection
            title="No recent records"
            description="Create and view authorised patient records under Medical Records in the menu."
          />
        </Card>
      </div>
    </div>
  );
}
