import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, Card, Modal } from '@/components/common';
import { Alert, EmptyState, UndoToast } from '@/components/feedback';
import { FormField, Input } from '@/components/forms';
import { extractApiError } from '@/services/api';
import { downloadCsv } from '../exposure';
import { radiationService } from '../services/radiationService';
import type { RadiationReadingItem } from '../types';

/** How long Undo stays on screen before the reading is really deleted. */
const UNDO_MS = 6000;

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

  const [hidden, setHidden] = useState<string[]>([]);
  const [undoable, setUndoable] = useState<RadiationReadingItem | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const pending = useRef<RadiationReadingItem | null>(null);
  const timer = useRef<number | undefined>(undefined);

  /** Really deletes the reading that is waiting for Undo. */
  const commitDelete = async () => {
    const reading = pending.current;
    if (!reading) return;
    pending.current = null;
    window.clearTimeout(timer.current);
    setUndoable(null);
    try {
      await radiationService.deleteReading(reading.id);
      await onChanged();
    } catch (err) {
      setHidden((ids) => ids.filter((id) => id !== reading.id));
      setListError(`The reading was not deleted. ${extractApiError(err).message}`);
    }
  };

  // Leaving the page finishes a delete that is still waiting
  const commitRef = useRef(commitDelete);
  commitRef.current = commitDelete;
  useEffect(() => () => void commitRef.current(), []);

  const startDelete = (reading: RadiationReadingItem) => {
    void commitDelete();
    setDeleting(null);
    setListError(null);
    pending.current = reading;
    setUndoable(reading);
    setHidden((ids) => [...ids, reading.id]);
    timer.current = window.setTimeout(() => void commitRef.current(), UNDO_MS);
  };

  const undoDelete = () => {
    const reading = pending.current;
    if (!reading) return;
    pending.current = null;
    window.clearTimeout(timer.current);
    setUndoable(null);
    setHidden((ids) => ids.filter((id) => id !== reading.id));
  };

  const present = readings.filter((r) => !hidden.includes(r.id));
  const today = new Date().toLocaleDateString('en-CA');
  const shown = present.filter(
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
      setError(
        !(Number(amount) > 0)
          ? 'Type an amount above 0, such as 0.5.'
          : 'Choose the date of the reading.'
      );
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
        <div className="sc-download">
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
          {shown.length === 0 && <span className="sc-field__hint">Nothing to download yet</span>}
        </div>
      }
    >
      <div className="sc-stack">
        {listError && <Alert variant="danger">{listError}</Alert>}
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
          <EmptyState
            title={present.length === 0 ? 'No readings yet' : 'No readings match'}
            description={
              present.length === 0
                ? 'Use the form above to record the first one.'
                : 'Change the name or dates to see more.'
            }
          />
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
                      <div className="sc-row-actions">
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
          <div className="sc-form__actions">
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              {busy ? 'Saving...' : 'Save correction'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={deleting !== null} title="Delete reading?" onClose={() => setDeleting(null)}>
        <div className="sc-stack">
          <p>
            Delete {deleting?.amountMsv} mSv on {deleting?.readingDate} for {deleting?.personName}?
          </p>
          <div className="sc-row-between">
            <Button variant="danger" onClick={() => deleting && startDelete(deleting)}>
              Yes, delete
            </Button>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Keep reading
            </Button>
          </div>
        </div>
      </Modal>

      {undoable && (
        <UndoToast
          message={`Deleted ${undoable.amountMsv} mSv for ${undoable.personName}.`}
          onUndo={undoDelete}
        />
      )}
    </Card>
  );
}
