import { useEffect, useState } from 'react';
import { Button, Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { extractApiError } from '@/services/api';
import { DoseChart } from '../components/DoseChart';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCsv } from '../exposure';
import { radiationService } from '../services/radiationService';
import type { RadiationSummaryItem } from '../types';

export function MyExposurePage() {
  const [summary, setSummary] = useState<RadiationSummaryItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    radiationService
      .getPersonalRadiationHistory()
      .then(setSummary)
      .catch((err) => setError(extractApiError(err).message));
  }, []);

  const readings = summary?.readings ?? [];

  return (
    <div className="sc-stack">
      <PageHeader title="My Exposure" subtitle="Your own radiation dose for the last 12 months." />

      {error && <Alert variant="danger">{error}</Alert>}

      {summary?.status && (
        <Card title="Total in the last 12 months">
          <div className="sc-row">
            <h2>{summary.totalMsv} mSv</h2>
            <StatusBadge status={summary.status} />
          </div>
          <p>{summary.statusMessage}. Demonstration limits: warning at 20, over limit at 30 mSv.</p>
        </Card>
      )}

      <Card title="Month by month">
        <DoseChart readings={readings} />
      </Card>

      <Card
        title="My readings"
        headerAction={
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
        }
      >
        {readings.length === 0 ? (
          <p>No readings in the last 12 months.</p>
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
    </div>
  );
}
