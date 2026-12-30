import { useCallback, useEffect, useState } from 'react';
import { Card, PageHeader } from '@/components/common';
import { Alert, EmptyState, LoadingSpinner } from '@/components/feedback';
import { useAuth } from '@/hooks';
import { extractApiError } from '@/services/api';
import { readCache, writeCache } from '../pageCache';
import { AddRadiationReadingForm } from '../components/AddRadiationReadingForm';
import { ReadingsTable } from '../components/ReadingsTable';
import { radiationService } from '../services/radiationService';
import type { DoseChangeItem, RadiationReadingItem, RadiationSummaryItem } from '../types';
import { describeChange } from '../changeHistory';

export function SafetyOfficerRadiationPage() {
  const { user } = useAuth();
  const key = `officer:${user?.id}`;
  const [saved] = useState(() =>
    readCache<[RadiationSummaryItem[], RadiationReadingItem[], DoseChangeItem[]]>(key)
  );
  const [people, setPeople] = useState<RadiationSummaryItem[]>(saved?.[0] ?? []);
  const [readings, setReadings] = useState<RadiationReadingItem[]>(saved?.[1] ?? []);
  const [changes, setChanges] = useState<DoseChangeItem[]>(saved?.[2] ?? []);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!saved);
  const [loaded, setLoaded] = useState(Boolean(saved));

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
      setLoaded(true);
      writeCache(key, [summary, all, history]);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [key]);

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

      {loading && <LoadingSpinner label="Loading readings..." />}

      {loaded && (
        <>
          <ReadingsTable readings={readings} onChanged={load} />

          <Card title="Change History" subtitle="Who corrected or deleted a reading">
            {changes.length === 0 ? (
              <EmptyState
                title="No changes yet"
                description="Corrected or deleted readings are listed here."
              />
            ) : (
              <div className="sc-table-wrapper">
                <table className="sc-table">
                  <thead>
                    <tr>
                      <th>When</th>
                      <th>Changed by</th>
                      <th>Staff member</th>
                      <th>Action</th>
                      <th>What changed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {changes.map((c) => {
                      const view = describeChange(c.details);
                      return (
                        <tr key={c.id}>
                          <td>
                            {new Date(c.createdAt).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </td>
                          <td>{c.changedBy}</td>
                          <td>{view.person}</td>
                          <td>{view.type}</td>
                          <td>
                            {view.lines.map((line) => (
                              <div key={line}>{line}</div>
                            ))}
                          </td>
                        </tr>
                      );
                    })}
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
