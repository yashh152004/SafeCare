import { Card, PageHeader, PlaceholderSection, Tabs, type TabItem } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { DashboardProfileSummary } from '../components/DashboardProfileSummary';

export function AdminDashboardPage() {
  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="sc-stack">
          <DashboardProfileSummary />
          <div className="sc-grid-2">
            <Card title="Pending Approvals" subtitle="Account and restricted-access reviews">
              <PlaceholderSection
                title="No pending requests"
                description="Pending registrations and restricted medical-record access requests will appear here."
              />
            </Card>
            <Card title="Security & Verification" subtitle="Certificates and activity alerts">
              <PlaceholderSection
                title="No alerts to review"
                description="Doctor certificate reviews and rule-based security alerts will appear here."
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
      id: 'approvals',
      label: 'Pending Approvals',
      content: (
        <Card title="Three-Admin Approval Queue" subtitle="Registration and special-access requests">
          <DataTablePlaceholder
            columns={[
              'Request ID',
              'Type',
              'Applicant',
              'Role',
              'Votes Progress',
              'Submitted At',
              'Actions',
            ]}
            emptyMessage="There are no pending approval requests at this time."
          />
        </Card>
      ),
    },
    {
      id: 'approval-history',
      label: 'Approval History',
      content: (
        <Card title="Completed Decisions">
          <DataTablePlaceholder
            columns={[
              'Request ID',
              'Type',
              'Target User',
              'Final Status',
              'Administrator Votes',
              'Reason',
              'Completed At',
            ]}
            emptyMessage="No completed approval decisions yet."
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
      <Tabs items={tabs} defaultTabId="overview" ariaLabel="Administrator workspace sections" />
    </div>
  );
}
