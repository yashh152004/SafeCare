import { useCallback, useEffect, useState } from 'react';
import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { ROLE_METADATA } from '@/constants';
import { extractApiError } from '@/services/api';
import { AddRadiationReadingForm } from '../components/AddRadiationReadingForm';
import { radiationService } from '../services/radiationService';
import type { RadiationReadingItem, RadiationSummaryItem } from '../types';

const COLUMNS = ['Person', 'Role', 'Amount (mSv)', 'Reading Date', 'Note'];

export function SafetyOfficerRadiationPage() {
  const [people, setPeople] = useState<RadiationSummaryItem[]>([]);
  const [readings, setReadings] = useState<RadiationReadingItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [summary, recent] = await Promise.all([
        radiationService.getExposureSummary(),
        radiationService.getRecentReadings(),
      ]);
      setPeople(summary);
      setReadings(recent);
      setError(null);
    } catch (err) {
      setError(extractApiError(err).message);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const roleOf = (personId: string) => {
    const person = people.find((p) => p.personId === personId);
    return person ? ROLE_METADATA[person.role].label : '-';
  };

  return (
    <div className="sc-stack">
      <PageHeader
        title="Radiation Management"
        subtitle="Record radiation readings for hospital staff and astronauts."
      />

      <Alert variant="warning" title="Demonstration limits">
        Staff (last 12 months): amber 20, red 30 mSv. Astronauts (career): amber 400, red 600 mSv.
      </Alert>

      {error && <Alert variant="danger">{error}</Alert>}

      <AddRadiationReadingForm people={people} onSaved={load} />

      <Card title="Recent Radiation Readings">
        {readings.length === 0 ? (
          <DataTablePlaceholder columns={COLUMNS} emptyMessage="No readings yet." />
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
                {readings.map((r) => (
                  <tr key={r.id}>
                    <td>{r.personName}</td>
                    <td>{roleOf(r.personId)}</td>
                    <td>{r.amountMsv}</td>
                    <td>{r.readingDate}</td>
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