import { useEffect, useState } from 'react';
import { Badge, Card, PageHeader, PlaceholderSection } from '@/components/common';
import { ROLE_METADATA } from '@/constants';
import { approvalService } from '@/features/approvals';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function AdminDashboardPage() {
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    approvalService
      .getPendingRequests()
      .then((requests) => setPendingCount(requests.length))
      .catch(() => setPendingCount(null));
  }, []);

  return (
    <div className="sc-stack">
      <PageHeader title="Administrator Dashboard" subtitle={ROLE_METADATA.ADMIN.description} />
      <DashboardProfileSummary />
      <div className="sc-grid-2">
        <Card
          title="Doctor Approval Queue"
          subtitle="Requires 3 independent administrator approvals"
          headerAction={
            pendingCount !== null ? (
              <Badge variant={pendingCount > 0 ? 'warning' : 'success'}>
                {pendingCount} Pending
              </Badge>
            ) : undefined
          }
        >
          <PlaceholderSection
            title="Three-Admin Governance"
            description="Open Approvals in the menu to approve or reject doctor registrations. Each of the 3 administrators votes independently."
          />
        </Card>
        <Card title="Verification & Security" subtitle="Certificates and activity alerts">
          <PlaceholderSection
            title="No alerts to review"
            description="Doctor certificate OCR reviews and security alerts will appear here when available."
          />
        </Card>
      </div>
    </div>
  );
}
