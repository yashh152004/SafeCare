import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Card, Modal } from '@/components/common';
import { Alert, EmptyState, LoadingSpinner } from '@/components/feedback';
import { FormField, Input } from '@/components/forms';
import { extractApiError } from '@/services/api';
import { approvalService } from '../services/approvalService';
import type { DoctorApprovalRequest } from '../types';
import { CertificatePreviewModal } from './CertificatePreviewModal';

export interface PendingApprovalsPanelProps {
  onCountChange?: (count: number) => void;
}

export function PendingApprovalsPanel({ onCountChange }: PendingApprovalsPanelProps) {
  const [requests, setRequests] = useState<DoctorApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  // Reject modal state
  const [rejectTarget, setRejectTarget] = useState<DoctorApprovalRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);

  // Certificate preview modal state
  const [certificateTarget, setCertificateTarget] = useState<DoctorApprovalRequest | null>(null);

  const loadPending = useCallback(async () => {
    setError(null);
    try {
      const data = await approvalService.getPendingRequests();
      setRequests(data);
      onCountChange?.(data.length);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const handleApprove = async (req: DoctorApprovalRequest) => {
    setError(null);
    setFeedback(null);
    setSubmittingId(req.id);
    try {
      const updated = await approvalService.submitVote({
        requestId: req.id,
        decision: 'APPROVED',
      });
      if (updated.status === 'APPROVED') {
        setFeedback(
          `${req.applicantName} has received all 3 administrator approvals and is now ACTIVE.`
        );
      } else {
        setFeedback(
          `Your approval for ${req.applicantName} has been recorded (${updated.approvalsCount} / ${updated.requiredApprovals}). Waiting for the remaining administrators.`
        );
      }
      await loadPending();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setSubmittingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      setRejectError('Please provide a reason for rejecting this applicant.');
      return;
    }

    setRejectError(null);
    setError(null);
    setFeedback(null);
    setSubmittingId(rejectTarget.id);
    try {
      await approvalService.submitVote({
        requestId: rejectTarget.id,
        decision: 'REJECTED',
        reason: rejectReason.trim(),
      });
      setFeedback(`${rejectTarget.applicantName}'s application has been rejected.`);
      setRejectTarget(null);
      setRejectReason('');
      await loadPending();
    } catch (err) {
      setRejectError(extractApiError(err).message);
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="sc-stack">
      {feedback && <Alert variant="success">{feedback}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card
        title="Pending Staff Approvals"
        subtitle="All 3 independent administrators must approve before a doctor or safety officer account becomes active."
        headerAction={
          <Button variant="secondary" size="sm" onClick={loadPending} disabled={loading}>
            Refresh
          </Button>
        }
      >
        {loading ? (
          <LoadingSpinner label="Loading pending registrations..." />
        ) : requests.length === 0 ? (
          <EmptyState
            title="No pending applications"
            description="When a new doctor or safety officer registers on SafeCare Space, their application will appear here for all three administrators to review."
          />
        ) : (
          <div className="sc-table-wrapper">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Licence &amp; Credentials</th>
                  <th>Hospital / Clinic</th>
                  <th>Certificate</th>
                  <th>Approvals</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.applicantName}</div>
                      <Badge variant="info">
                        {req.applicantRole === 'SAFETY_OFFICER' ? 'Safety Officer' : 'Doctor'}
                      </Badge>
                      <div className="sc-field__hint">{req.applicantEmail}</div>
                      <div className="sc-field__hint">{req.applicantPhone}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{req.registrationNumber || '—'}</div>
                      <div className="sc-field__hint">
                        {[req.specialisation, req.qualification].filter(Boolean).join(' • ') || '—'}
                      </div>
                    </td>
                    <td>{req.organisation || '—'}</td>
                    <td>
                      {req.hasCertificate ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setCertificateTarget(req)}
                        >
                          View Certificate
                        </Button>
                      ) : (
                        <span className="sc-field__hint">Not uploaded</span>
                      )}
                    </td>
                    <td>
                      <div className="sc-stack-sm" style={{ gap: '6px' }}>
                        <Badge variant={req.approvalsCount > 0 ? 'info' : 'warning'}>
                          {req.approvalsCount} / {req.requiredApprovals} Approved
                        </Badge>
                        {req.votes.length > 0 && (
                          <div className="sc-field__hint">
                            Approved by: {req.votes.map((v) => v.adminName).join(', ')}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {req.currentAdminHasVoted ? (
                        <Badge variant="success">You voted: {req.currentAdminDecision}</Badge>
                      ) : (
                        <div className="sc-row" style={{ gap: '8px' }}>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={submittingId === req.id}
                            onClick={() => handleApprove(req)}
                          >
                            {submittingId === req.id ? 'Saving...' : 'Approve'}
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={submittingId === req.id}
                            onClick={() => {
                              setRejectTarget(req);
                              setRejectReason('');
                              setRejectError(null);
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(rejectTarget)}
        title={`Reject ${rejectTarget?.applicantName ?? 'applicant'}`}
        onClose={() => {
          setRejectTarget(null);
          setRejectReason('');
          setRejectError(null);
        }}
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setRejectTarget(null);
                setRejectReason('');
                setRejectError(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={submittingId !== null}
              onClick={handleConfirmReject}
            >
              Confirm Rejection
            </Button>
          </>
        }
      >
        <div className="sc-stack-sm">
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            Rejecting this application immediately blocks account activation and records your reason
            in Approval History.
          </p>
          <FormField
            id="reject-reason"
            label="Reason for rejection"
            required
            error={rejectError ?? undefined}
          >
            <Input
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                if (rejectError) setRejectError(null);
              }}
              placeholder="e.g., Licence number does not match uploaded certificate"
            />
          </FormField>
        </div>
      </Modal>

      <CertificatePreviewModal
        request={certificateTarget}
        onClose={() => setCertificateTarget(null)}
      />
    </div>
  );
}
