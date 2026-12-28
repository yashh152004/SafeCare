import { Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { ConnectionSummaryCard } from '@/features/patient-doctor-connections';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function PatientDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader title="Patient Dashboard" subtitle={ROLE_METADATA.PATIENT.description} />
      <DashboardProfileSummary />
      <div className="sc-grid-2">
        <ConnectionSummaryCard viewer="PATIENT" />
        <Card title="Medical Records" subtitle="Your personal clinical history">
          <PlaceholderSection
            title="No medical records available"
            description="Medical records added by your connected doctors will appear under Medical Records in the menu."
          />
        </Card>
      </div>
    </div>
  );
}
