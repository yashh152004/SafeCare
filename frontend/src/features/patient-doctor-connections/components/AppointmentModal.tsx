import { useState, type FormEvent } from 'react';
import { Button, Modal } from '@/components/common';
import { FormField, Input } from '@/components/forms';
import { extractApiError } from '@/services/api';
import type { PatientDoctorConnection } from '@/types';
import { toDateInput, toTimeInput } from '../connectionDates';
import { connectionService } from '../services/connectionService';

interface Props {
  connection: PatientDoctorConnection;
  onClose: () => void;
  onSaved: (message: string) => void;
}

/** Accepts a pending patient with an appointment, or changes an accepted patient's appointment. */
export function AppointmentModal({ connection, onClose, onSaved }: Props) {
  const { id, patientName, appointmentAt } = connection;
  const accepting = connection.status === 'PENDING';

  const [date, setDate] = useState(appointmentAt ? toDateInput(appointmentAt) : '');
  const [time, setTime] = useState(appointmentAt ? toTimeInput(appointmentAt) : '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!date || !time) {
      setError('Choose the appointment date and time.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const chosen = `${date}T${time}`;
      if (accepting) {
        await connectionService.accept(id, chosen);
        onSaved(`${patientName} is now your patient, and the appointment is saved.`);
      } else {
        await connectionService.changeAppointment(id, chosen);
        onSaved(`The appointment for ${patientName} has been changed.`);
      }
    } catch (err) {
      setError(extractApiError(err).message);
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      title={accepting ? `Accept ${patientName}` : `Change appointment for ${patientName}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="appointment-form" size="sm" disabled={saving}>
            {saving ? 'Saving...' : 'Confirm'}
          </Button>
        </>
      }
    >
      <form id="appointment-form" className="sc-stack-sm" onSubmit={handleSubmit} noValidate>
        <FormField id="appointment-date" label="Appointment date" required>
          <Input
            id="appointment-date"
            type="date"
            min={toDateInput(new Date())}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </FormField>
        <FormField
          id="appointment-time"
          label="Appointment time"
          required
          hint="Indian time"
          error={error ?? undefined}
        >
          <Input
            id="appointment-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </FormField>
      </form>
    </Modal>
  );
}
