import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

export function ConnectionRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Connections"
        subtitle="Track outgoing connection requests and view your active doctors."
      />

      <Card title="Connection Requests & Active Doctors">
        <DataTablePlaceholder
          columns={['Doctor', 'Assigned Nurse', 'Connection Status', 'Requested At']}
          emptyMessage="You have no active doctor connections or pending requests yet."
        />
      </Card>
    </div>
  );
}
