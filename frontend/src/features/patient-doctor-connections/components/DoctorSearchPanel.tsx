import { useCallback, useEffect, useState } from 'react';
import { Button, Card } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { DataTablePlaceholder } from '@/components/tables';
import { matchesSpecialisation, OTHER, SPECIALISATIONS } from '@/constants/specialisations';
import { extractApiError } from '@/services/api';
import { connectionService } from '../services/connectionService';
import type { DoctorCard } from '../types/connection.types';
import { ConnectionStatusBadge } from './ConnectionStatusBadge';

const COLUMNS = ['Doctor', 'Specialisation', 'Qualification', 'Hospital / Clinic', 'Request'];
const ALL = 'All specialisations';

export function DoctorSearchPanel() {
  const [name, setName] = useState('');
  const [specialisation, setSpecialisation] = useState(ALL);
  const [doctors, setDoctors] = useState<DoctorCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setDoctors(await connectionService.searchDoctors(''));
    } catch (err) {
      setMessage({ ok: false, text: extractApiError(err).message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const shown = doctors.filter(
    (d) =>
      d.fullName.toLowerCase().includes(name.trim().toLowerCase()) &&
      (specialisation === ALL || matchesSpecialisation(d.specialisation, specialisation))
  );

  const handleSend = async (doctor: DoctorCard) => {
    setMessage(null);
    setSendingId(doctor.id);
    try {
      await connectionService.sendRequest(doctor.id);
      setMessage({ ok: true, text: `Your request was sent to ${doctor.fullName}.` });
    } catch (err) {
      setMessage({ ok: false, text: extractApiError(err).message });
    }
    await load();
    setSendingId(null);
  };

  return (
    <Card title="Approved Doctors">
      <div className="sc-stack">
        <div className="sc-grid-2">
          <FormField id="doctor-specialisation" label="Specialisation">
            <Select
              id="doctor-specialisation"
              value={specialisation}
              onChange={(e) => setSpecialisation(e.target.value)}
              options={[ALL, ...SPECIALISATIONS, OTHER].map((v) => ({ value: v, label: v }))}
            />
          </FormField>
          <FormField id="doctor-name" label="Doctor name">
            <Input id="doctor-name" value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
        </div>

        {message && <Alert variant={message.ok ? 'success' : 'danger'}>{message.text}</Alert>}

        {loading ? (
          <LoadingSpinner label="Loading doctors..." />
        ) : shown.length === 0 ? (
          <DataTablePlaceholder columns={COLUMNS} emptyMessage="No doctors match. Clear the name or choose All specialisations." />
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
                {shown.map((doctor) => {
                  const status = doctor.connectionStatus;
                  const canSend = status !== 'PENDING' && status !== 'ACCEPTED';
                  return (
                    <tr key={doctor.id}>
                      <td>{doctor.fullName}</td>
                      <td>{doctor.specialisation || '—'}</td>
                      <td>{doctor.qualification || '—'}</td>
                      <td>{doctor.organisation || '—'}</td>
                      <td>
                        <div className="sc-row">
                          {status && <ConnectionStatusBadge status={status} />}
                          {canSend && (
                            <Button
                              size="sm"
                              disabled={sendingId !== null}
                              loading={sendingId === doctor.id}
                              onClick={() => handleSend(doctor)}
                            >
                              {sendingId === doctor.id ? 'Sending...' : 'Send request'}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
}
