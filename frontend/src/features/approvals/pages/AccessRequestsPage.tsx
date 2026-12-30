import { PageHeader } from '@/components/common';
import { AccessRequestsPanel } from '../components/AccessRequestsPanel';

export function AccessRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Access Requests"
        subtitle="Doctors asking to open restricted medical records. All three admins must approve."
      />
      <AccessRequestsPanel />
    </div>
  );
}
