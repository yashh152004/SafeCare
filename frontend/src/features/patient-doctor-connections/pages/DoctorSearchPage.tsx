import { Card, PageHeader } from '@/components/common';
import { DataTablePlaceholder } from '@/components/tables';

export function DoctorSearchPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Find Doctors"
        subtitle="Browse approved physicians and submit patient–doctor connection requests."
      />

      <Card title="Approved Doctors Directory">
        <DataTablePlaceholder
          columns={['Doctor Name', 'Licence Reference', 'Specialisation', 'Action']}
          emptyMessage="No approved doctors are listed yet."
        />
      </Card>
    </div>
  );
}
