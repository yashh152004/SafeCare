import { useEffect, useState } from 'react';
import { Button, Modal } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { extractApiError } from '@/services/api';
import { approvalService } from '../services/approvalService';
import type { DoctorApprovalRequest } from '../types';

export interface CertificatePreviewModalProps {
  request: DoctorApprovalRequest | null;
  onClose: () => void;
}

export function CertificatePreviewModal({ request, onClose }: CertificatePreviewModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!request) {
      setImageUrl(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    setLoading(true);
    setError(null);
    setImageUrl(null);

    approvalService
      .fetchCertificateBlobUrl(request.id)
      .then((url) => {
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setImageUrl(url);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(extractApiError(err).message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [request]);

  return (
    <Modal
      isOpen={Boolean(request)}
      title={request ? `Medical Certificate — ${request.applicantName}` : 'Medical Certificate'}
      onClose={onClose}
      footer={
        <>
          {imageUrl && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.open(imageUrl, '_blank', 'noopener,noreferrer')}
            >
              Open Full Size
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      {request && (
        <div className="sc-stack-sm">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '8px 16px',
              padding: '12px',
              background: 'var(--color-bg-subtle, #f7f5ee)',
              borderRadius: '8px',
              border: '1px solid var(--color-border)',
              fontSize: 'var(--font-size-sm)',
            }}
          >
            <div>
              <div className="sc-field__hint">Licence Number</div>
              <div style={{ fontWeight: 600 }}>{request.registrationNumber || '—'}</div>
            </div>
            <div>
              <div className="sc-field__hint">Specialisation</div>
              <div style={{ fontWeight: 600 }}>{request.specialisation || '—'}</div>
            </div>
            <div>
              <div className="sc-field__hint">Qualification</div>
              <div style={{ fontWeight: 600 }}>{request.qualification || '—'}</div>
            </div>
            <div>
              <div className="sc-field__hint">Hospital / Clinic</div>
              <div style={{ fontWeight: 600 }}>{request.organisation || '—'}</div>
            </div>
          </div>

          {loading && <LoadingSpinner label="Loading private medical certificate..." />}
          {error && <Alert variant="danger">{error}</Alert>}

          {imageUrl && !loading && (
            <div
              style={{
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                overflow: 'hidden',
                background: '#ffffff',
                maxHeight: '58vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={imageUrl}
                alt={`Medical licence certificate uploaded by ${request.applicantName}`}
                style={{
                  maxWidth: '100%',
                  maxHeight: '58vh',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
