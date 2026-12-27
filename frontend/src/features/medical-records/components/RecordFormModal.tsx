import { useEffect, useState, type FormEvent } from 'react';
import { Button, Modal } from '@/components/common';
import { Alert } from '@/components/feedback';
import { FormField, Input, Select } from '@/components/forms';
import { extractApiError } from '@/services/api';
import type { MedicalRecord } from '@/types';
import { ACCEPTED_FILES, checkFiles, MAX_FILES } from '../recordFiles';
import { medicalRecordService } from '../services/medicalRecordService';
import type { PatientOption } from '../types';

interface Props {
  /** The record to change, or null to add a new one. */
  record: MedicalRecord | null;
  onClose: () => void;
  onSaved: (message: string, ok: boolean) => void;
}

export function RecordFormModal({ record, onClose, onSaved }: Props) {
  const [patients, setPatients] = useState<PatientOption[] | null>(null);
  const [patientId, setPatientId] = useState('');
  const [title, setTitle] = useState(record?.title ?? '');
  const [details, setDetails] = useState(record?.details ?? '');
  const [restricted, setRestricted] = useState(record?.restricted ?? false);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (record) return;
    medicalRecordService
      .connectedPatients()
      .then(setPatients)
      .catch((err) => setError(extractApiError(err).message));
  }, [record]);

  const findProblem = (): string | null => {
    if (!record && !patientId) return 'Choose a patient.';
    if (!title.trim()) return 'Enter a title.';
    if (!details.trim()) return 'Enter the details.';
    return checkFiles(files, record?.files.length ?? 0);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = findProblem();
    setError(problem);
    if (problem) return;

    setSaving(true);
    let id: string;
    try {
      const input = { title: title.trim(), details: details.trim(), restricted };
      const saved = record
        ? await medicalRecordService.change(record.id, input)
        : await medicalRecordService.create({ patientId, ...input });
      id = saved.id;
    } catch (err) {
      setError(extractApiError(err).message);
      setSaving(false);
      return;
    }

    // The record is saved by now, so a file problem must not make the doctor add it twice
    const failed: string[] = [];
    for (const file of files) {
      try {
        await medicalRecordService.addFile(id, file);
      } catch (err) {
        failed.push(`${file.name}: ${extractApiError(err).message}`);
      }
    }
    onSaved(
      failed.length === 0
        ? 'The record is saved.'
        : `The record is saved, but these files were not added. Edit the record to try again. ${failed.join(' ')}`,
      failed.length === 0
    );
  };

  return (
    <Modal
      isOpen
      title={record ? 'Edit record' : 'Add record'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="record-form" size="sm" disabled={saving}>
            {saving ? 'Saving...' : 'Save record'}
          </Button>
        </>
      }
    >
      <form
        id="record-form"
        className="sc-stack-sm"
        style={{ maxHeight: 'calc(100vh - 240px)', overflowY: 'auto', padding: '4px' }}
        onSubmit={handleSubmit}
        noValidate
      >
        {error && <Alert variant="danger">{error}</Alert>}
        {!record && (
          <FormField
            id="record-patient"
            label="Patient"
            required
            hint={patients?.length === 0 ? 'You have no connected patients yet.' : undefined}
          >
            <Select
              id="record-patient"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="Choose a patient"
              options={(patients ?? []).map((p) => ({ value: p.id, label: p.fullName }))}
            />
          </FormField>
        )}
        <FormField id="record-title" label="Title" required>
          <Input
            id="record-title"
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </FormField>
        <FormField id="record-details" label="Details" required>
          <textarea
            id="record-details"
            className="sc-input"
            rows={5}
            maxLength={10000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </FormField>
        <FormField
          id="record-files"
          label="Add files"
          hint={`PDF, JPG or PNG. Up to 5 MB each and ${MAX_FILES} files in total. Files cannot be removed later.`}
        >
          <Input
            id="record-files"
            type="file"
            multiple
            accept={ACCEPTED_FILES}
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          />
        </FormField>
        <label style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
          <input
            type="checkbox"
            checked={restricted}
            onChange={(e) => setRestricted(e.target.checked)}
          />
          <span>
            Restricted record
            <span className="sc-field__hint" style={{ display: 'block' }}>
              Other doctors need approval from all three admins to open it.
            </span>
          </span>
        </label>
      </form>
    </Modal>
  );
}
