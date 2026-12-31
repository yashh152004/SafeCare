import { useEffect, useState } from 'react';
import { Button, Card, PageHeader } from '@/components/common';
import { Alert, EmptyState, LoadingSpinner } from '@/components/feedback';
import { useAuth } from '@/hooks';
import { extractApiError } from '@/services/api';
import { readCache, writeCache } from '../pageCache';
import { DoseChart } from '../components/DoseChart';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCsv } from '../exposure';
import { radiationService } from '../services/radiationService';
import type { RadiationSummaryItem } from '../types';
import { DoseMeter } from '../components/DoseMeter';

export function MyExposurePage() {
  const { user } = useAuth();
  const key = `mine:${user?.id}`;
  const [summary, setSummary] = useState<RadiationSummaryItem | null>(
    () => readCache<RadiationSummaryItem>(key) ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => !readCache(key));

  useEffect(() => {
    radiationService
      .getPersonalRadiationHistory()
      .then((data) => {
        setSummary(data);
        writeCache(key, data);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [key]);

  const readings = summary?.readings ?? [];

  return (
    <div className="sc-stack">
      <PageHeader title="My Exposure" subtitle="Your own radiation dose for the last 12 months." />

      {error && <Alert variant="danger">{error}</Alert>}

      {loading && <LoadingSpinner label="Loading your readings..." />}

      {!loading && (summary || !error) && (
        <>
        {summary?.status && (
          <Card title="Total in the last 12 months">
            <div className="sc-row">
              <span className="sc-stat__value">{summary.totalMsv} mSv</span>
              <StatusBadge status={summary.status} />
            </div>
            <DoseMeter total={summary.totalMsv} status={summary.status} />
            <p>{summary.statusMessage}. These are demonstration limits.</p>
          </Card>
        )}

        <Card title="Month by month">
          <DoseChart readings={readings} />
        </Card>

        <Card
          title="My readings"
          headerAction={
            <div className="sc-download">
              <Button
                variant="secondary"
                size="sm"
                disabled={readings.length === 0}
                onClick={() =>
                  downloadCsv(
                    'my-radiation-readings.csv',
                    ['Date', 'Amount (mSv)', 'Note'],
                    readings.map((r) => [r.readingDate, r.amountMsv, r.note ?? ''])
                  )
                }
              >
                Download
              </Button>
              {readings.length === 0 && <span className="sc-field__hint">Nothing to download yet</span>}
            </div>
          }
        >
          {readings.length === 0 ? (
            <EmptyState
              title="No readings in the last 12 months"
              description="Readings appear here after the Safety Officer records them."
            />
          ) : (
            <div className="sc-table-wrapper">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount (mSv)</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.map((r) => (
                    <tr key={r.id}>
                      <td>{r.readingDate}</td>
                      <td>{r.amountMsv}</td>
                      <td>{r.note || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        </>
      )}
    </div>
  );
}
