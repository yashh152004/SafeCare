import { Card, PlaceholderSection } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { formatDateTime } from '@/features/patient-doctor-connections/connectionDates';
import { useMedicalRecords } from '../hooks/useMedicalRecords';

/** The three newest records, for the patient's and doctor's dashboards. */
export function RecordSummaryCard() {
  const { records, loading, error } = useMedicalRecords();

  return (
    <Card title="Medical Records" subtitle={`Total: ${records.length}`}>
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : records.length === 0 ? (
        <PlaceholderSection
          title="No medical records yet"
          description="New records will appear here and under Medical Records in the menu."
        />
      ) : (
        <div className="sc-stack-sm">
          {records.slice(0, 3).map((r) => (
            <div key={r.id}>
              <strong>{r.title ?? 'Restricted record'}</strong>
              <div className="sc-field__hint">
                {r.patientName} • {formatDateTime(r.createdAt)}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
