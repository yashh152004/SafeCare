import { useState, type ReactNode } from 'react';
import { Button, Card } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { extractApiError } from '@/services/api';
import type { PatientDoctorConnection } from '@/types';
import { formatDateTime } from '../connectionDates';
import { useConnections } from '../hooks/useConnections';
import { connectionService } from '../services/connectionService';
import { AppointmentModal } from './AppointmentModal';
import { ConnectionStatusBadge } from './ConnectionStatusBadge';
import { EndConnectionModal } from './EndConnectionModal';

interface TableProps {
  title: string;
  columns: string[];
  emptyMessage: string;
  rows: PatientDoctorConnection[];
  renderCells: (connection: PatientDoctorConnection) => ReactNode;
}

function PatientTable({ title, columns, emptyMessage, rows, renderCells }: TableProps) {
  return (
    <Card title={title}>
      {rows.length === 0 ? (
        <DataTablePlaceholder columns={columns} emptyMessage={emptyMessage} />
      ) : (
        <div className="sc-table-wrapper">
          <table className="sc-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>{c.patientName}</td>
                  {renderCells(c)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

/** The doctor's new requests, connected patients, and past ones. */
export function DoctorPatientsPanel() {
  const { connections, loading, error, reload } = useConnections();
  const [scheduling, setScheduling] = useState<PatientDoctorConnection | null>(null);
  const [ending, setEnding] = useState<PatientDoctorConnection | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSaved = (text: string) => {
    setScheduling(null);
    setEnding(null);
    setMessage({ ok: true, text });
    void reload();
  };

  const handleReject = async (connection: PatientDoctorConnection) => {
    setMessage(null);
    setRejectingId(connection.id);
    try {
      await connectionService.reject(connection.id);
      setMessage({ ok: true, text: `The request from ${connection.patientName} was rejected.` });
    } catch (err) {
      setMessage({ ok: false, text: extractApiError(err).message });
    }
    await reload();
    setRejectingId(null);
  };

  if (loading) {
    return <LoadingSpinner label="Loading your patients..." />;
  }

  return (
    <div className="sc-stack">
      {message && <Alert variant={message.ok ? 'success' : 'danger'}>{message.text}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <PatientTable
        title="New Requests"
        columns={['Patient', 'Requested', 'Action']}
        emptyMessage="No new requests. Patients send them from Find Doctors."
        rows={connections.filter((c) => c.status === 'PENDING')}
        renderCells={(c) => (
          <>
            <td>{formatDateTime(c.requestedAt)}</td>
            <td>
              <div className="sc-row-actions">
                <Button
                  size="sm"
                  disabled={rejectingId !== null}
                  onClick={() => setScheduling(c)}
                >
                  Accept
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={rejectingId !== null}
                  loading={rejectingId === c.id}
                  onClick={() => handleReject(c)}
                >
                  Reject
                </Button>
              </div>
            </td>
          </>
        )}
      />

      <PatientTable
        title="Connected Patients"
        columns={['Patient', 'Appointment', 'Connected since', 'Action']}
        emptyMessage="No patients yet. Accept a request above to connect."
        rows={connections.filter((c) => c.status === 'ACCEPTED')}
        renderCells={(c) => (
          <>
            <td>{formatDateTime(c.appointmentAt)}</td>
            <td>{formatDateTime(c.decidedAt)}</td>
            <td>
              <div className="sc-row-actions">
                <Button variant="secondary" size="sm" onClick={() => setScheduling(c)}>
                  Change appointment
                </Button>
                <Button variant="danger" size="sm" onClick={() => setEnding(c)}>
                  End connection
                </Button>
              </div>
            </td>
          </>
        )}
      />

      <PatientTable
        title="Rejected and Ended"
        columns={['Patient', 'Status', 'Date', 'Reason']}
        emptyMessage="Rejected requests and ended connections will be kept here."
        rows={connections.filter((c) => c.status === 'REJECTED' || c.status === 'ENDED')}
        renderCells={(c) => (
          <>
            <td>
              <ConnectionStatusBadge status={c.status} />
            </td>
            <td>{formatDateTime(c.endedAt ?? c.decidedAt)}</td>
            <td>
              {c.endReason
                ? `${c.endedBy === 'DOCTOR' ? 'By you' : 'By the patient'}: ${c.endReason}`
                : '—'}
            </td>
          </>
        )}
      />

      {scheduling && (
        <AppointmentModal
          connection={scheduling}
          onClose={() => setScheduling(null)}
          onSaved={handleSaved}
        />
      )}
      {ending && (
        <EndConnectionModal
          connectionId={ending.id}
          personName={ending.patientName}
          endedBy="DOCTOR"
          onClose={() => setEnding(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
