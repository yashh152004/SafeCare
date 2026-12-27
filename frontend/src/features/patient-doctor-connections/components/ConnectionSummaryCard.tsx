import { Card, PlaceholderSection } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { formatDateTime } from '../connectionDates';
import { useConnections } from '../hooks/useConnections';

/** Short list for the patient's or doctor's dashboard. */
export function ConnectionSummaryCard({ viewer }: { viewer: 'PATIENT' | 'DOCTOR' }) {
  const { connections, loading, error } = useConnections();
  const forPatient = viewer === 'PATIENT';
  const accepted = connections.filter((c) => c.status === 'ACCEPTED');
  const pending = connections.filter((c) => c.status === 'PENDING').length;

  return (
    <Card
      title={forPatient ? 'Connected Doctors' : 'Connected Patients'}
      subtitle={`Requests waiting: ${pending}`}
    >
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : accepted.length === 0 ? (
        <PlaceholderSection
          title={forPatient ? 'No connected doctors yet' : 'No connected patients yet'}
          description={
            forPatient
              ? 'Open Find Doctors in the menu to send a request.'
              : 'Open My Patients in the menu to see new requests.'
          }
        />
      ) : (
        <div className="sc-stack-sm">
          {accepted.map((c) => (
            <div key={c.id}>
              <strong>{forPatient ? c.doctorName : c.patientName}</strong>
              <div className="sc-field__hint">Appointment: {formatDateTime(c.appointmentAt)}</div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
