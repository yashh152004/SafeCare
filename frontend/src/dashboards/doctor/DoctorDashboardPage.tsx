import { PageHeader } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { RecordSummaryCard } from '@/features/medical-records';
import { ConnectionSummaryCard } from '@/features/patient-doctor-connections';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function DoctorDashboardPage() {
  return (
    <div className="sc-stack">
      <PageHeader title="Doctor Dashboard" subtitle={ROLE_METADATA.DOCTOR.description} />
      <DashboardProfileSummary />
      <div className="sc-grid-2">
        <ConnectionSummaryCard viewer="DOCTOR" />
        <RecordSummaryCard />
      </div>
    </div>
  );
}
