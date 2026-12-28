import { PageHeader } from '@/components/common';
import { DoctorSearchPanel } from '../components/DoctorSearchPanel';

export function DoctorSearchPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Find Doctors"
        subtitle="Search approved doctors and send them a connection request."
      />
      <DoctorSearchPanel />
    </div>
  );
}
