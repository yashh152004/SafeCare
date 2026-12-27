import { useState } from 'react';
import { Badge, Card, PageHeader, PlaceholderSection, Tabs, type TabItem } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { ApprovalHistoryPanel, PendingApprovalsPanel } from '@/features/approvals';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function AdminDashboardPage() {
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  const tabs: TabItem[] = [
    {
      id: 'approvals',
      label: pendingCount !== null && pendingCount > 0
        ? `Pending Approvals (${pendingCount})`
        : 'Pending Approvals',
      content: <PendingApprovalsPanel onCountChange={setPendingCount} />,
    },
    {
      id: 'approval-history',
      label: 'Approval History',
      content: <ApprovalHistoryPanel />,
    },
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="sc-stack">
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
                description="Use the Pending Approvals tab to approve or reject doctor registrations. Each of the 3 administrators votes independently."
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
      ),
    },
    {
      id: 'users',
      label: 'User Management',
      content: (
        <Card title="Registered Accounts">
          <DataTablePlaceholder
            columns={['Full Name', 'Email', 'Role', 'Account Status', 'Registered At', 'Actions']}
            emptyMessage="No user accounts to display yet."
          />
        </Card>
      ),
    },
    {
      id: 'certificates',
      label: 'Certificate Review',
      content: (
        <div className="sc-stack">
          <Card title="Doctor Certificates Queue">
            <DataTablePlaceholder
              columns={['Doctor Applicant', 'Submitted Licence No.', 'File Type', 'Check Status', 'Actions']}
              emptyMessage="No doctor certificates pending review."
            />
          </Card>
          <div className="sc-grid-2">
            <Card title="Document Text Extraction">
              <PlaceholderSection
                title="No certificate selected"
                description="Select an uploaded doctor certificate to inspect extracted text with masked personal identifiers."
              />
            </Card>
            <Card title="Field Comparison">
              <PlaceholderSection
                title="Comparison results"
                description="Extracted name and licence number comparison will appear here to assist your review."
              />
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: 'activity',
      label: 'Activity & Alerts',
      content: (
        <div className="sc-stack">
          <Card title="Security Alerts">
            <PlaceholderSection
              title="No active security alerts"
              description="Alerts for repeated failed login attempts or unusual medical-record access will appear here."
            />
          </Card>
          <Card title="Activity Log">
            <DataTablePlaceholder
              columns={['Timestamp', 'Actor', 'Event Type', 'Target', 'Outcome', 'Details']}
              emptyMessage="No activity events recorded yet."
            />
          </Card>
        </div>
      ),
    },
  ];

  return (
    <div className="sc-stack">
      <PageHeader title="Administrator Dashboard" subtitle={ROLE_METADATA.ADMIN.description} />
      <Tabs items={tabs} defaultTabId="approvals" ariaLabel="Administrator workspace sections" />
    </div>
  );
}
