import { useState } from 'react';
import { Badge, Button, Card } from '@/components/common';
import { Alert } from '@/components/feedback';
import { formatDateTime } from '@/features/patient-doctor-connections/connectionDates';
import type { MedicalRecord, MedicalRecordFile } from '@/types';
import { formatSize } from '../recordFiles';
import { medicalRecordService } from '../services/medicalRecordService';

interface Props {
  record: MedicalRecord;
  onBack: () => void;
  onEdit: () => void;
}

export function RecordDetailsCard({ record, onBack, onEdit }: Props) {
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async (file: MedicalRecordFile) => {
    setError(null);
    try {
      await medicalRecordService.downloadFile(record.id, file);
    } catch {
      // The server's message cannot be read from a file reply, so show a general one
      setError('This file could not be downloaded. Your access may have ended. Go back and try again.');
    }
  };

  return (
    <Card
      title={record.title ?? 'Restricted record'}
      subtitle={`${record.patientName} • Written by ${record.doctorName}`}
      headerAction={
        <div className="sc-row">
          {record.canEdit && (
            <Button size="sm" onClick={onEdit}>
              Edit
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={onBack}>
            Back to records
          </Button>
        </div>
      }
    >
      <div className="sc-stack">
        {error && <Alert variant="danger">{error}</Alert>}
        {record.accessUntil && (
          <Alert variant="warning">
            You can open this record until {formatDateTime(record.accessUntil)}.
          </Alert>
        )}
        <div className="sc-row">
          <Badge variant={record.restricted ? 'warning' : 'success'}>
            {record.restricted ? 'Restricted' : 'Normal'}
          </Badge>
          <span className="sc-field__hint">
            Added {formatDateTime(record.createdAt)}. Last changed {formatDateTime(record.updatedAt)}.
          </span>
        </div>
        <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{record.details}</p>
        <div className="sc-stack-sm">
          <strong>Files</strong>
          {record.files.length === 0 && <span className="sc-field__hint">No files added.</span>}
          {record.files.map((file) => (
            <div key={file.id} className="sc-row">
              <span style={{ overflowWrap: 'anywhere' }}>{file.fileName}</span>
              <span className="sc-field__hint">{formatSize(file.sizeBytes)}</span>
              <Button
                variant="secondary"
                size="sm"
                aria-label={`Download ${file.fileName}`}
                onClick={() => handleDownload(file)}
              >
                Download
              </Button>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
