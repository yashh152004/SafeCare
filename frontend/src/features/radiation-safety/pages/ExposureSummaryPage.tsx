import { useEffect, useState } from 'react';
import { Button, Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { ROLE_METADATA } from '@/constants';
import { extractApiError } from '@/services/api';
import { DoseChart } from '../components/DoseChart';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCsv, STATUS_INFO, STATUS_ORDER } from '../exposure';
import { radiationService } from '../services/radiationService';
import type { RadiationSummaryItem } from '../types';

export function ExposureSummaryPage() {
  const [people, setPeople] = useState<RadiationSummaryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [status, setStatus] = useState('ALL');
  const [chartFor, setChartFor] = useState<string | null>(null);

  useEffect(() => {
    radiationService
      .getExposureSummary()
      .then(setPeople)
      .catch((err) => setError(extractApiError(err).message));
  }, []);

  const rows = STATUS_ORDER.flatMap((s) => people.filter((p) => p.status === s)).filter(
    (p) =>
      (p.personName ?? '').toLowerCase().includes(name.trim().toLowerCase()) &&
      (status === 'ALL' || p.status === status)
  );
  const chartPerson = people.find((p) => p.personId === chartFor);

  return (
    <div className="sc-stack">
      <PageHeader
        title="Exposure Summary"
        subtitle="Total radiation and safety colour for each tracked person."
      />

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="sc-grid-3">
        {STATUS_ORDER.map((s) => (
          <Card key={s}>
            <StatusBadge status={s} />
            <h2>{people.filter((p) => p.status === s).length}</h2>
          </Card>
        ))}
      </div>

      <Card
        title="Personnel Cumulative Exposure"
        headerAction={
          <Button
            variant="secondary"
            size="sm"
            disabled={rows.length === 0}
            onClick={() =>
              downloadCsv(
                'exposure-summary.csv',
                ['Person', 'Role', 'Total (mSv), last 12 months', 'Status'],
                rows.map((p) => [
                  p.personName ?? '',
                  ROLE_METADATA[p.role].label,
                  p.totalMsv,
                  `${p.status} - ${STATUS_INFO[p.status].label}`,
                ])
              )
            }
          >
            Download report
          </Button>
        }
      >
        <div className="sc-stack">
          <div className="sc-grid-2">
            <FormField id="summary-name" label="Search by name">
              <Input id="summary-name" value={name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField id="summary-status" label="Colour">
              <Select
                id="summary-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All colours' },
                  ...STATUS_ORDER.map((s) => ({
                    value: s,
                    label: `${s} - ${STATUS_INFO[s].label}`,
                  })),
                ]}
              />
            </FormField>
          </div>

          {rows.length === 0 ? (
            <p>No people to show.</p>
          ) : (
            <div className="sc-table-wrapper">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Role</th>
                    <th>Total (mSv), last 12 months</th>
                    <th>Status</th>
                    <th>Chart</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.personId}>
                      <td>{p.personName}</td>
                      <td>{ROLE_METADATA[p.role].label}</td>
                      <td>{p.totalMsv}</td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                      <td>
                        <Button variant="secondary" size="sm" onClick={() => setChartFor(p.personId)}>
                          Show
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {chartPerson && (
        <Card title={`${chartPerson.personName}: month by month`}>
          <DoseChart readings={chartPerson.readings ?? []} />
        </Card>
      )}
    </div>
  );
}
