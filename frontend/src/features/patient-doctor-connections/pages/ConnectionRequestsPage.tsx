import { PageHeader } from '@/components/common';
import { MyConnectionsPanel } from '../components/MyConnectionsPanel';

export function ConnectionRequestsPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="My Connections"
        subtitle="See your doctors, your requests and your appointments."
      />
      <MyConnectionsPanel />
    </div>
  );
}
