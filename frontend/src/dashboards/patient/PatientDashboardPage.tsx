import { PageHeader } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { RecordSummaryCard } from '@/features/medical-records';
import { ConnectionSummaryCard } from '@/features/patient-doctor-connections';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function PatientDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader title="Patient Dashboard" subtitle={ROLE_METADATA.PATIENT.description} />
      <DashboardProfileSummary />
      <div className="sc-grid-2">
        <ConnectionSummaryCard viewer="PATIENT" />
        <RecordSummaryCard />
      </div>
    </div>
  );
}
