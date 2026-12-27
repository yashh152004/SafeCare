import { useState } from 'react';
import { Button, Card } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import type { PatientDoctorConnection } from '@/types';
import { formatDateTime } from '../connectionDates';
import { useConnections } from '../hooks/useConnections';
import { ConnectionStatusBadge } from './ConnectionStatusBadge';
import { EndConnectionModal } from './EndConnectionModal';

const COLUMNS = ['Doctor', 'Status', 'Appointment', 'Requested', 'Action'];

/** The patient's list of doctors, requests and appointments. */
export function MyConnectionsPanel() {
  const { connections, loading, error, reload } = useConnections();
  const [ending, setEnding] = useState<PatientDoctorConnection | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSaved = (text: string) => {
    setEnding(null);
    setMessage(text);
    void reload();
  };

  return (
    <Card
      title="My Doctors and Requests"
      headerAction={
        <Button variant="secondary" size="sm" onClick={reload}>
          Refresh
        </Button>
      }
    >
      <div className="sc-stack">
        {message && <Alert variant="success">{message}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <LoadingSpinner label="Loading your connections..." />
        ) : connections.length === 0 ? (
          <DataTablePlaceholder
            columns={COLUMNS}
            emptyMessage="You have no doctors or requests yet. Open Find Doctors to send one."
          />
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
                {connections.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div>{c.doctorName}</div>
                      <div className="sc-field__hint">
                        {[c.doctorSpecialisation, c.doctorOrganisation].filter(Boolean).join(' • ')}
                      </div>
                    </td>
                    <td>
                      <ConnectionStatusBadge status={c.status} />
                      {c.status === 'ENDED' && (
                        <div className="sc-field__hint">
                          {c.endedBy === 'PATIENT' ? 'By you' : 'By the doctor'}: {c.endReason}
                        </div>
                      )}
                    </td>
                    <td>{formatDateTime(c.appointmentAt)}</td>
                    <td>{formatDateTime(c.requestedAt)}</td>
                    <td>
                      {c.status === 'ACCEPTED' ? (
                        <Button variant="danger" size="sm" onClick={() => setEnding(c)}>
                          End connection
                        </Button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {ending && (
        <EndConnectionModal
          connectionId={ending.id}
          personName={ending.doctorName}
          endedBy="PATIENT"
          onClose={() => setEnding(null)}
          onSaved={handleSaved}
        />
      )}
    </Card>
  );
}
