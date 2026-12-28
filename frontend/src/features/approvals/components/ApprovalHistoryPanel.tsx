import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Card } from '@/components/common';
import { Alert, EmptyState, LoadingSpinner } from '@/components/feedback';
import { extractApiError } from '@/services/api';
import { approvalService } from '../services/approvalService';
import type { DoctorApprovalRequest } from '../types';
import { CertificatePreviewModal } from './CertificatePreviewModal';

export function ApprovalHistoryPanel() {
  const [history, setHistory] = useState<DoctorApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [certificateTarget, setCertificateTarget] = useState<DoctorApprovalRequest | null>(null);

  const loadHistory = useCallback(async () => {
    setError(null);
    try {
      const data = await approvalService.getApprovalHistory();
      setHistory(data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <div className="sc-stack">
      {error && <Alert variant="danger">{error}</Alert>}

      <Card
        title="Approval History"
        subtitle="Completed three-admin staff approval and rejection decisions."
        headerAction={
          <Button variant="secondary" size="sm" onClick={loadHistory} disabled={loading}>
            Refresh
          </Button>
        }
      >
        {loading ? (
          <LoadingSpinner label="Loading approval history..." />
        ) : history.length === 0 ? (
          <EmptyState
            title="No completed decisions yet"
            description="Approved and rejected staff registrations will appear here with administrator votes and reasons."
          />
        ) : (
          <div className="sc-table-wrapper">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Licence</th>
                  <th>Certificate</th>
                  <th>Final Status</th>
                  <th>Admin Votes</th>
                  <th>Rejection Reason</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.applicantName}</div>
                      <div className="sc-field__hint">{item.applicantEmail}</div>
                    </td>
                    <td>{item.registrationNumber || '—'}</td>
                    <td>
                      {item.hasCertificate ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setCertificateTarget(item)}
                        >
                          View Certificate
                        </Button>
                      ) : (
                        <span className="sc-field__hint">Not uploaded</span>
                      )}
                    </td>
                    <td>
                      <Badge variant={item.status === 'APPROVED' ? 'success' : 'danger'}>
                        {item.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="sc-stack-sm" style={{ gap: '4px' }}>
                        {item.votes.map((vote) => (
                          <div key={vote.id} className="sc-field__hint">
                            <strong>{vote.adminName}</strong>: {vote.decision}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>{item.rejectionReason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CertificatePreviewModal
        request={certificateTarget}
        onClose={() => setCertificateTarget(null)}
      />
    </div>
  );
}
