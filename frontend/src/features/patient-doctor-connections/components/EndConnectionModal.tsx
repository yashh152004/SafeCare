import { useState, type FormEvent } from 'react';
import { Button, Modal } from '@/components/common';
import { FormField, Input, Select } from '@/components/forms';
import { OTHER } from '@/constants/specialisations';
import { extractApiError } from '@/services/api';
import { END_REASONS } from '../connectionOptions';
import { connectionService } from '../services/connectionService';

interface Props {
  connectionId: string;
  /** The other person in the connection. */
  personName: string;
  /** Who is ending it. The choices are different for patients and doctors. */
  endedBy: 'PATIENT' | 'DOCTOR';
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function EndConnectionModal({
  connectionId,
  personName,
  endedBy,
  onClose,
  onSaved,
}: Props) {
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
      await connectionService.end(connectionId, reason);
      onSaved(`Your connection with ${personName} has ended.`);
    } catch (err) {
      setError(extractApiError(err).message);
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      title={`End connection with ${personName}`}
      onClose={onClose}
      footer={
        <>
          <Button type="submit" form="end-form" variant="danger" size="sm" loading={saving}>
            {saving ? 'Ending...' : 'End connection'}
          </Button>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Keep connection
          </Button>
        </>
      }
    >
      <form id="end-form" className="sc-stack-sm" onSubmit={handleSubmit} noValidate>
        <p>This also cancels the appointment. {personName} will see your reason.</p>
        <FormField
          id="end-reason"
          label="Reason"
          required
          error={choice === OTHER ? undefined : (error ?? undefined)}
        >
          <Select
            id="end-reason"
            value={choice}
            onChange={(e) => {
              setChoice(e.target.value);
              setError(null);
            }}
            placeholder="Choose a reason"
            options={[...END_REASONS[endedBy], OTHER].map((v) => ({ value: v, label: v }))}
          />
        </FormField>
        {choice === OTHER && (
          <FormField id="end-other" label="Your reason" required error={error ?? undefined}>
            <Input
              id="end-other"
              maxLength={500}
              value={otherReason}
              onChange={(e) => setOtherReason(e.target.value)}
            />
          </FormField>
        )}
      </form>
    </Modal>
  );
}
