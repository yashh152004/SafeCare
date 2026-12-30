import { useState, type FormEvent } from 'react';
import { Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { RADIATION_DEMO_THRESHOLDS, ROLE_METADATA } from '@/constants';
import { extractApiError } from '@/services/api';
import { radiationService } from '../services/radiationService';
import type { RadiationSummaryItem } from '../types';
import { StatusBadge } from './StatusBadge';

interface Props {
  people: RadiationSummaryItem[];
  onSaved: () => Promise<void>;
}

/** Today (or some years ago) written as YYYY-MM-DD. */
function dateText(yearsAgo = 0): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() - yearsAgo);
  return date.toLocaleDateString('en-CA');
}

/** What the person's total and colour will be after saving. */
function preview(person: RadiationSummaryItem, amount: number, date: string) {
  const limits = RADIATION_DEMO_THRESHOLDS.HOSPITAL_STAFF;
  const counts = date >= dateText(1);
  const total = Number((person.totalMsv + (counts ? amount : 0)).toFixed(3));

  if (total >= limits.redMsv) return { total, colour: 'RED' as const };
  if (total >= limits.amberMsv) return { total, colour: 'AMBER' as const };
  return { total, colour: 'GREEN' as const };
}

export function AddRadiationReadingForm({ people, onSaved }: Props) {
  const [personId, setPersonId] = useState('');
  const [amount, setAmount] = useState('');
  const [readingDate, setReadingDate] = useState(dateText());
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const person = people.find((p) => p.personId === personId);
  const amountMsv = Number(amount);
  const after = person && amountMsv > 0 ? preview(person, amountMsv, readingDate) : null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage(null);

    if (!personId || !(amountMsv > 0) || !readingDate) {
      setTried(true);
      return;
    }

    setTried(false);
    setSaving(true);
    try {
      await radiationService.addReading({ personId, amountMsv, readingDate, note });
    } catch (error) {
      setMessage({ ok: false, text: extractApiError(error).message });
      setSaving(false);
      return;
    }

    setAmount('');
    setNote('');
    setMessage({ ok: true, text: 'Reading saved.' });
    setSaving(false);
    await onSaved();
  };

  return (
    <Card title="Record Radiation Reading">
      <form className="sc-stack" onSubmit={handleSubmit} noValidate>
        {message && <Alert variant={message.ok ? 'success' : 'danger'}>{message.text}</Alert>}

        <div className="sc-grid-3">
          <FormField id="dose-person" label="Person" required error={tried && !personId ? 'Choose who this reading is for.' : undefined}>
            <Select
              id="dose-person"
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
              placeholder="Choose a person"
              options={people.map((p) => ({
                value: p.personId,
                label: `${p.personName} (${ROLE_METADATA[p.role].label})`,
              }))}
            />
          </FormField>
          <FormField id="dose-amount" label="Amount (mSv)" required error={tried && !(amountMsv > 0) ? 'Type a number above 0, such as 0.5.' : undefined}>
            <Input
              id="dose-amount"
              type="number"
              min="0.001"
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </FormField>
          <FormField id="dose-date" label="Reading date" required error={tried && !readingDate ? 'Choose the date of the reading.' : undefined}>
            <Input
              id="dose-date"
              type="date"
              max={dateText()}
              value={readingDate}
              onChange={(e) => setReadingDate(e.target.value)}
            />
          </FormField>
        </div>

        <FormField id="dose-note" label="Note">
          <Input
            id="dose-note"
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </FormField>

        {after && (
          <p>
            After you save: <strong>{after.total} mSv</strong>{' '}
            <StatusBadge status={after.colour} />
          </p>
        )}

        <div className="sc-form__actions">
          <Button type="submit" loading={saving}>
            {saving ? 'Saving...' : 'Save reading'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
