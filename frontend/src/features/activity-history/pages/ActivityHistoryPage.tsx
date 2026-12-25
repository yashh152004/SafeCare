import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';
import { SecurityAlertsPlaceholder } from '../components/SecurityAlertsPlaceholder';

/**
 * Phase 6 Placeholder Page — Activity History & Security Alerts (/admin/activity-history).
 * TODO(Phase 6): Load append-only audit events and predefined security alerts from backend.
 */
export function ActivityHistoryPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Activity History & Security Alerts"
        subtitle="Inspect append-only platform activity records and predefined security alerts."
        phaseLabel="Phase 6 Placeholder"
      />

      <SecurityAlertsPlaceholder />

      <Card
        title="Append-Only Activity Log"
        subtitle="Login attempts, approvals, connections, medical-record views, and radiation entries"
      >
        <DataTablePlaceholder
          columns={['Timestamp', 'Actor', 'Event Type', 'Target', 'Outcome', 'Details']}
          emptyMessage="Platform activity history records will appear here once Phase 6 is implemented."
        />
      </Card>
    </div>
  );
}
