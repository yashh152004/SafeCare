import { useCallback, useEffect, useState } from 'react';
import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { extractApiError } from '@/services/api';
import { AddRadiationReadingForm } from '../components/AddRadiationReadingForm';
import { ReadingsTable } from '../components/ReadingsTable';
import { radiationService } from '../services/radiationService';
import type { DoseChangeItem, RadiationReadingItem, RadiationSummaryItem } from '../types';

export function SafetyOfficerRadiationPage() {
  const [people, setPeople] = useState<RadiationSummaryItem[]>([]);
  const [readings, setReadings] = useState<RadiationReadingItem[]>([]);
  const [changes, setChanges] = useState<DoseChangeItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [summary, all, history] = await Promise.all([
        radiationService.getExposureSummary(),
        radiationService.getAllReadings(),
        radiationService.getChanges(),
      ]);
      setPeople(summary);
      setReadings(all);
      setChanges(history);
      setError(null);
    } catch (err) {
      setError(extractApiError(err).message);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="sc-stack">
      <PageHeader
        title="Radiation Management"
        subtitle="Record and correct radiation readings for hospital staff."
      />

      <Alert variant="warning" title="Demonstration limits">
        Staff (last 12 months): warning at 20, over limit at 30 mSv.
      </Alert>

      {error && <Alert variant="danger">{error}</Alert>}

      <AddRadiationReadingForm people={people} onSaved={load} />

      <ReadingsTable readings={readings} onChanged={load} />

      <Card title="Change History" subtitle="Who corrected or deleted a reading">
        {changes.length === 0 ? (
          <p>No changes yet.</p>
        ) : (
          <div className="sc-table-wrapper">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>What changed</th>
                </tr>
              </thead>
              <tbody>
                {changes.map((c) => (
                  <tr key={c.id}>
                    <td>{new Date(c.createdAt).toLocaleString('en-IN')}</td>
                    <td>{c.changedBy}</td>
                    <td>{c.details}</td>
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
