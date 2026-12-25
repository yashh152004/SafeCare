import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { SecurityAlertsPlaceholder } from '../components/SecurityAlertsPlaceholder';

export function ActivityHistoryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Activity History & Security Alerts"
        subtitle="Inspect platform activity logs and security alerts across hospital and safety operations."
      />

      <SecurityAlertsPlaceholder />

      <Card
        title="Activity Log"
        subtitle="Logins, approvals, connections, medical-record views, and radiation entries"
      >
        <DataTablePlaceholder
          columns={['Timestamp', 'Actor', 'Event Type', 'Target', 'Outcome', 'Details']}
          emptyMessage="No activity events recorded yet."
        />
      </Card>
    </div>
  );
}
