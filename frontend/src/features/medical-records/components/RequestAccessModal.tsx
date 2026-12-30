import { useState, type FormEvent } from 'react';
import { Button, Modal } from '@/components/common';
import { FormField, Input, Select } from '@/components/forms';
import { OTHER } from '@/constants/specialisations';
import { extractApiError } from '@/services/api';
import type { MedicalRecord } from '@/types';
import { ACCESS_REASONS } from '../accessReasons';
import { medicalRecordService } from '../services/medicalRecordService';

interface Props {
  record: MedicalRecord;
  onClose: () => void;
  onSaved: (message: string, ok: boolean) => void;
}

export function RequestAccessModal({ record, onClose, onSaved }: Props) {
  const [choice, setChoice] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const reason = choice === OTHER ? otherReason.trim() : choice;
    if (!reason) {
      setError(choice === OTHER ? 'Write your reason.' : 'Choose a reason.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await medicalRecordService.requestAccess(record.id, reason);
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
        <FormField
          id="access-reason"
          label="Reason"
          required
          error={choice === OTHER ? undefined : (error ?? undefined)}
        >
          <Select
            id="access-reason"
            value={choice}
            onChange={(e) => {
              setChoice(e.target.value);
              setError(null);
            }}
            placeholder="Choose a reason"
            options={[...ACCESS_REASONS, OTHER].map((v) => ({ value: v, label: v }))}
          />
        </FormField>
        {choice === OTHER && (
          <FormField id="access-other" label="Your reason" required error={error ?? undefined}>
            <Input
              id="access-other"
              maxLength={1000}
              value={otherReason}
              onChange={(e) => setOtherReason(e.target.value)}
            />
          </FormField>
        )}
      </form>
    </Modal>
  );
}
