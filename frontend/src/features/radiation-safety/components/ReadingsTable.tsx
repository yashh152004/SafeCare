import { useState, type FormEvent } from 'react';
import { Button, Card, Modal } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input } from '@/components/forms';
import { extractApiError } from '@/services/api';
import { downloadCsv } from '../exposure';
import { radiationService } from '../services/radiationService';
import type { RadiationReadingItem } from '../types';

interface Props {
  readings: RadiationReadingItem[];
  onChanged: () => Promise<void>;
}

/** All readings, with search, date filter, edit, delete and download. */
export function ReadingsTable({ readings, onChanged }: Props) {
  const [name, setName] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [editing, setEditing] = useState<RadiationReadingItem | null>(null);
  const [deleting, setDeleting] = useState<RadiationReadingItem | null>(null);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const today = new Date().toLocaleDateString('en-CA');
  const shown = readings.filter(
    (r) =>
      r.personName.toLowerCase().includes(name.trim().toLowerCase()) &&
      (!from || r.readingDate >= from) &&
      (!to || r.readingDate <= to)
  );

  const openEdit = (r: RadiationReadingItem) => {
    setError(null);
    setEditing(r);
    setAmount(String(r.amountMsv));
    setDate(r.readingDate);
    setNote(r.note ?? '');
  };

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      setEditing(null);
      setDeleting(null);
      await onChanged();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    if (!(Number(amount) > 0) || !date) {
      setError('Enter a date and an amount above 0.');
      return;
    }
    void run(() =>
      radiationService.correctReading(editing.id, {
        amountMsv: Number(amount),
        readingDate: date,
        note,
      })
    );
  };

  return (
    <Card
      title="All Readings"
      headerAction={
        <Button
          variant="secondary"
          size="sm"
          disabled={shown.length === 0}
          onClick={() =>
            downloadCsv(
              'radiation-readings.csv',
              ['Person', 'Date', 'Amount (mSv)', 'Note'],
              shown.map((r) => [r.personName, r.readingDate, r.amountMsv, r.note ?? ''])
            )
          }
        >
          Download
        </Button>
      }
    >
      <div className="sc-stack">
        <div className="sc-grid-3">
          <FormField id="filter-name" label="Search by name">
            <Input id="filter-name" value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
          <FormField id="filter-from" label="From date">
            <Input id="filter-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </FormField>
          <FormField id="filter-to" label="To date">
            <Input id="filter-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </FormField>
        </div>

        {shown.length === 0 ? (
          <p>No readings to show.</p>
        ) : (
          <div className="sc-table-wrapper">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Date</th>
                  <th>Amount (mSv)</th>
                  <th>Note</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td>{r.personName}</td>
                    <td>{r.readingDate}</td>
                    <td>{r.amountMsv}</td>
                    <td>{r.note || '-'}</td>
                    <td>
                      <div className="sc-row">
                        <Button variant="secondary" size="sm" onClick={() => openEdit(r)}>
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            setError(null);
                            setDeleting(r);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={editing !== null} title="Correct reading" onClose={() => setEditing(null)}>
        <form className="sc-stack" onSubmit={save} noValidate>
          {error && <Alert variant="danger">{error}</Alert>}
          <p>{editing?.personName}</p>
          <FormField id="edit-amount" label="Amount (mSv)" required>
            <Input
              id="edit-amount"
              type="number"
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </FormField>
          <FormField id="edit-date" label="Reading date" required>
            <Input
              id="edit-date"
              type="date"
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </FormField>
          <FormField id="edit-note" label="Note">
            <Input id="edit-note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </FormField>
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving...' : 'Save correction'}
          </Button>
        </form>
      </Modal>

      <Modal isOpen={deleting !== null} title="Delete reading?" onClose={() => setDeleting(null)}>
        <div className="sc-stack">
          {error && <Alert variant="danger">{error}</Alert>}
          <p>
            Delete {deleting?.amountMsv} mSv on {deleting?.readingDate} for {deleting?.personName}?
          </p>
          <Button
            variant="danger"
            disabled={busy}
            onClick={() => deleting && void run(() => radiationService.deleteReading(deleting.id))}
          >
            {busy ? 'Deleting...' : 'Yes, delete'}
          </Button>
        </div>
      </Modal>
    </Card>
  );
}
