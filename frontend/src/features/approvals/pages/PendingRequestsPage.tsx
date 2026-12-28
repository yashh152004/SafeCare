import { PageHeader } from '@/components/common';
import { ApprovalRulesPlaceholder } from '../components/ApprovalRulesPlaceholder';
import { PendingApprovalsPanel } from '../components/PendingApprovalsPanel';

export function PendingRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Pending Staff Approvals"
        subtitle="Review new doctors and safety officers. All three administrators must approve before they can log in."
      />
      <PendingApprovalsPanel />
      <ApprovalRulesPlaceholder />
    </div>
  );
}
