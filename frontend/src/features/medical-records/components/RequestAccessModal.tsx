import { useState, type FormEvent } from 'react';
import { Button, Modal } from '@/components/common';
import { FormField, Input } from '@/components/forms';
import { extractApiError } from '@/services/api';
import type { MedicalRecord } from '@/types';
import { medicalRecordService } from '../services/medicalRecordService';

interface Props {
  record: MedicalRecord;
  onClose: () => void;
  onSaved: (message: string, ok: boolean) => void;
}

export function RequestAccessModal({ record, onClose, onSaved }: Props) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError('Give a reason for needing access.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await medicalRecordService.requestAccess(record.id, reason.trim());
      onSaved('Your request was sent to the three admins.', true);
    } catch (err) {
      setError(extractApiError(err).message);
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      title="Request access"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="access-form" size="sm" disabled={saving}>
            {saving ? 'Sending...' : 'Send request'}
          </Button>
        </>
      }
    >
      <form id="access-form" className="sc-stack-sm" onSubmit={handleSubmit} noValidate>
        <p>
          This is a restricted record of {record.patientName}, written by {record.doctorName}. If all
          three admins approve, you can open it for 24 hours.
        </p>
        <FormField id="access-reason" label="Reason" required error={error ?? undefined}>
          <Input
            id="access-reason"
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </FormField>
      </form>
    </Modal>
  );
}
