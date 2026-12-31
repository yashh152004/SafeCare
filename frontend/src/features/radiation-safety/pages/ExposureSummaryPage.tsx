import { useEffect, useState } from 'react';
import { Button, Card, PageHeader } from '@/components/common';
import { Alert, EmptyState, LoadingSpinner } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { ROLE_METADATA } from '@/constants';
import { useAuth } from '@/hooks';
import { extractApiError } from '@/services/api';
import { readCache, writeCache } from '../pageCache';
import { DoseChart } from '../components/DoseChart';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCsv, STATUS_INFO, STATUS_ORDER } from '../exposure';
import { radiationService } from '../services/radiationService';
import type { RadiationSummaryItem } from '../types';

export function ExposureSummaryPage() {
  const { user } = useAuth();
  const key = `summary:${user?.id}`;
  const [people, setPeople] = useState<RadiationSummaryItem[]>(
    () => readCache<RadiationSummaryItem[]>(key) ?? []
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => !readCache(key));
  const [name, setName] = useState('');
  const [status, setStatus] = useState('ALL');
  const [chartFor, setChartFor] = useState<string | null>(null);

  useEffect(() => {
    radiationService
      .getExposureSummary()
      .then((data) => {
        setPeople(data);
        writeCache(key, data);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [key]);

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
            <div className="sc-stat">
              <StatusBadge status={s} />
              <span className="sc-stat__value">
                {loading || (error && people.length === 0) ? '–' : people.filter((p) => p.status === s).length}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Card
        title="Personnel Cumulative Exposure"
        headerAction={
          <div className="sc-download">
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
            {rows.length === 0 && <span className="sc-field__hint">Nothing to download yet</span>}
          </div>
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

          {loading ? (
            <LoadingSpinner label="Loading exposure totals..." />
          ) : error && people.length === 0 ? null : rows.length === 0 ? (
            <EmptyState
              title={people.length === 0 ? 'No tracked staff yet' : 'No one matches'}
              description={
                people.length === 0
                  ? 'Approved doctors and safety officers appear here.'
                  : 'Change the name or colour filter to see more people.'
              }
            />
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
