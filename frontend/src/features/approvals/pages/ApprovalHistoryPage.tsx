import { PageHeader } from '@/components/common';
import { ApprovalHistoryPanel } from '../components/ApprovalHistoryPanel';

export function ApprovalHistoryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Approval History"
        subtitle="Audit trail of approved and rejected doctor registrations across all three administrators."
      />
      <ApprovalHistoryPanel />
    </div>
  );
}
