import { useState } from 'react';
import { Badge, Button, Card } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import { formatDateTime } from '@/features/patient-doctor-connections/connectionDates';
import { extractApiError } from '@/services/api';
import type { MedicalRecord } from '@/types';
import { useMedicalRecords } from '../hooks/useMedicalRecords';
import { medicalRecordService } from '../services/medicalRecordService';
import { RecordDetailsCard } from './RecordDetailsCard';
import { RecordFormModal } from './RecordFormModal';
import { RequestAccessModal } from './RequestAccessModal';

/** The list of records, and one open record. Doctors can also add, edit and request access. */
export function RecordsPanel({ viewer }: { viewer: 'PATIENT' | 'DOCTOR' }) {
  const isDoctor = viewer === 'DOCTOR';
  const { records, loading, error, reload } = useMedicalRecords();
  const [opened, setOpened] = useState<MedicalRecord | null>(null);
  const [form, setForm] = useState<{ record: MedicalRecord | null } | null>(null);
  const [requesting, setRequesting] = useState<MedicalRecord | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const columns = [
    ...(isDoctor ? ['Patient'] : []),
    'Title',
    'Written by',
    'Type',
    'Added',
    'Action',
  ];

  const open = async (id: string) => {
    try {
      setOpened(await medicalRecordService.open(id));
    } catch (err) {
      setOpened(null);
      setMessage({ ok: false, text: extractApiError(err).message });
      await reload();
    }
  };

  const handleOpen = (id: string) => {
    setMessage(null);
    void open(id);
  };

  const handleSaved = (text: string, ok: boolean) => {
    setForm(null);
    setRequesting(null);
    setMessage({ ok, text });
    void reload();
    if (opened) void open(opened.id);
  };

  const handleBack = () => {
    setOpened(null);
    setMessage(null);
    void reload();
  };

  return (
    <div className="sc-stack">
      {message && <Alert variant={message.ok ? 'success' : 'danger'}>{message.text}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {opened ? (
        <RecordDetailsCard
          record={opened}
          onBack={handleBack}
          onEdit={() => setForm({ record: opened })}
        />
      ) : (
        <Card
          title={isDoctor ? 'Records of your connected patients' : 'Your records'}
          headerAction={
            <div className="sc-row">
              {isDoctor && (
                <Button size="sm" onClick={() => setForm({ record: null })}>
                  Add record
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={reload}>
                Refresh
              </Button>
            </div>
          }
        >
          {loading ? (
            <LoadingSpinner label="Loading records..." />
          ) : records.length === 0 ? (
            <DataTablePlaceholder columns={columns} emptyMessage="No medical records yet." />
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
                  {records.map((r) => (
                    <tr key={r.id}>
                      {isDoctor && <td>{r.patientName}</td>}
                      <td>
                        {r.title ?? 'Title hidden'}
                        {r.accessUntil && (
                          <div className="sc-field__hint">Open until {formatDateTime(r.accessUntil)}</div>
                        )}
                        {r.rejectionReason && (
                          <div className="sc-field__hint">Request rejected: {r.rejectionReason}</div>
                        )}
                      </td>
                      <td>{r.doctorName}</td>
                      <td>
                        <Badge variant={r.restricted ? 'warning' : 'success'}>
                          {r.restricted ? 'Restricted' : 'Normal'}
                        </Badge>
                      </td>
                      <td>{formatDateTime(r.createdAt)}</td>
                      <td>
                        {r.access === 'OPEN' && (
                          <Button variant="secondary" size="sm" onClick={() => handleOpen(r.id)}>
                            Open
                          </Button>
                        )}
                        {r.access === 'PENDING' && <Badge variant="info">Waiting for admins</Badge>}
                        {r.access === 'LOCKED' && (
                          <Button size="sm" onClick={() => setRequesting(r)}>
                            Request access
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {form && (
        <RecordFormModal record={form.record} onClose={() => setForm(null)} onSaved={handleSaved} />
      )}
      {requesting && (
        <RequestAccessModal
          record={requesting}
          onClose={() => setRequesting(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
