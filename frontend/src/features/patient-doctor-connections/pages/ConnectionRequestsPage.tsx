import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

/**
 * Phase 3 Placeholder Page — Patient Connection Requests (/patient/connections).
 * TODO(Phase 3): Display pending, accepted, and rejected doctor connection requests.
 */
export function ConnectionRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Connections"
        subtitle="Track outgoing connection requests and view your active doctors."
        phaseLabel="Phase 3 Placeholder"
      />

      <Card title="Connection Requests & Active Doctors">
        <DataTablePlaceholder
          columns={['Doctor', 'Assigned Nurse', 'Connection Status', 'Requested At']}
          emptyMessage="Your patient–doctor connections will appear here in Phase 3."
        />
      </Card>
    </div>
  );
}
