import { PageHeader } from '@/components/common';
import { ApprovalRulesPlaceholder } from '../components/ApprovalRulesPlaceholder';
import { PendingApprovalsPanel } from '../components/PendingApprovalsPanel';

export function PendingRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Pending Doctor Approvals"
        subtitle="Review newly registered doctors. All three administrators must approve before a doctor can log in."
      />
      <PendingApprovalsPanel />
      <ApprovalRulesPlaceholder />
    </div>
  );
}
