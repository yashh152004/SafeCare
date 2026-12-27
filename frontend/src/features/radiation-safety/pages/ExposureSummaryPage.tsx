import { useEffect, useState } from 'react';
import { Badge, Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { extractApiError } from '@/services/api';
import { radiationService } from '../services/radiationService';
import type { RadiationSummaryItem } from '../types';

const COLUMNS = ['Person', 'Role', 'Period', 'Total (mSv)', 'Status', 'Notice'];

/** The order also decides who is shown first. */
const COLOURS = [
  { status: 'RED', badge: 'danger' },
  { status: 'AMBER', badge: 'warning' },
  { status: 'GREEN', badge: 'success' },
] as const;

export function ExposureSummaryPage() {
  const [people, setPeople] = useState<RadiationSummaryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    radiationService
      .getExposureSummary()
      .then(setPeople)
      .catch((err) => setError(extractApiError(err).message));
  }, []);

  const rows = COLOURS.flatMap(({ status, badge }) =>
    people.filter((p) => p.status === status).map((p) => ({ ...p, badge }))
  );

  return (
    <div className="sc-stack">
      <PageHeader
        title="Exposure Summary"
        subtitle="Total radiation and safety colour for each tracked person."
      />

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="sc-grid-3">
        {COLOURS.map(({ status, badge }) => (
          <Card key={status}>
            <Badge variant={badge}>{status}</Badge>
            <h2>{people.filter((p) => p.status === status).length}</h2>
          </Card>
        ))}
      </div>

      <Card title="Personnel Cumulative Exposure">
        {rows.length === 0 ? (
          <DataTablePlaceholder columns={COLUMNS} emptyMessage="No people to show yet." />
        ) : (
          <div className="sc-table-wrapper">
            <table className="sc-table">
              <thead>
                <tr>
                  {COLUMNS.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.personId}>
                    <td>{p.personName}</td>
                    <td>{ROLE_METADATA[p.role].label}</td>
                    <td>{p.measurementPeriod === 'CAREER' ? 'Career' : 'Last 12 months'}</td>
                    <td>{p.totalMsv}</td>
                    <td>
                      <Badge variant={p.badge}>{p.status}</Badge>
                    </td>
                    <td>{p.statusMessage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}