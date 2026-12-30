import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge, Button, Card, Modal } from '@/components/common';
import { Alert, LoadingSpinner } from '@/components/feedback';
import { FormField, Input } from '@/components/forms';
import { DataTablePlaceholder } from '@/components/tables';
import { formatDateTime } from '@/features/patient-doctor-connections/connectionDates';
import { extractApiError } from '@/services/api';
import { approvalService } from '../services/approvalService';
import type { AccessRequest, ApprovalDecision } from '../types';

const WAITING = ['Doctor', 'Record', 'Reason', 'Approvals', 'Action'];
const DECIDED = ['Doctor', 'Record', 'Reason', 'Result'];

/** Admins never see the record's title or text here, only who is asking and why. */
export function AccessRequestsPanel() {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [rejecting, setRejecting] = useState<AccessRequest | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRequests(await approvalService.getAccessRequests());
    } catch (err) {
      setMessage({ ok: false, text: extractApiError(err).message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const vote = async (request: AccessRequest, decision: ApprovalDecision, why?: string) => {
    setSaving(true);
    setMessage(null);
    try {
      const result = await approvalService.submitVote({ requestId: request.id, decision, reason: why });
      let text = `Your approval is saved. ${request.doctorName} still needs the other admins.`;
      if (result.status === 'APPROVED') {
        text = `${request.doctorName} can now open the record for 24 hours.`;
      } else if (result.status === 'REJECTED') {
        text = `The request from ${request.doctorName} was rejected.`;
      }
      setMessage({ ok: true, text });
    } catch (err) {
      setMessage({ ok: false, text: extractApiError(err).message });
    }
    setRejecting(null);
    await load();
    setSaving(false);
  };

  const handleReject = (event: FormEvent) => {
    event.preventDefault();
    if (!rejecting) return;
    if (!reason.trim()) {
      setReasonError('Give a reason for rejecting this request.');
      return;
    }
    void vote(rejecting, 'REJECTED', reason.trim());
  };

  const waiting = requests.filter((r) => r.status === 'PENDING');
  const decided = requests.filter((r) => r.status !== 'PENDING');

  const whoAndWhy = (r: AccessRequest) => (
    <>
      <td>{r.doctorName}</td>
      <td>
        <div>Patient: {r.patientName}</div>
        <div className="sc-field__hint">
          Written by {r.recordAuthorName}, {formatDateTime(r.recordCreatedAt)}
        </div>
      </td>
      <td style={{ overflowWrap: 'anywhere' }}>{r.accessReason}</td>
    </>
  );

  if (loading) return <LoadingSpinner label="Loading access requests..." />;

  return (
    <div className="sc-stack">
      {message && <Alert variant={message.ok ? 'success' : 'danger'}>{message.text}</Alert>}

      <Card
        title="Waiting for approval"
        headerAction={
          <Button variant="secondary" size="sm" onClick={load}>
            Refresh
          </Button>
        }
      >
        {waiting.length === 0 ? (
          <DataTablePlaceholder columns={WAITING} emptyMessage="No requests are waiting." />
        ) : (
          <div className="sc-table-wrapper">
            <table className="sc-table">
              <thead>
                <tr>
                  {WAITING.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {waiting.map((r) => (
                  <tr key={r.id}>
                    {whoAndWhy(r)}
                    <td>
                      <Badge variant={r.approvalsCount > 0 ? 'info' : 'warning'}>
                        {r.approvalsCount} / {r.requiredApprovals}
                      </Badge>
                      {r.approvedBy.length > 0 && (
                        <div className="sc-field__hint">{r.approvedBy.join(', ')}</div>
                      )}
                    </td>
                    <td>
                      {r.currentAdminDecision ? (
                        <Badge variant="success">You approved</Badge>
                      ) : (
                        <div className="sc-row">
                          <Button size="sm" disabled={saving} onClick={() => vote(r, 'APPROVED')}>
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={saving}
                            onClick={() => {
                              setReason('');
                              setReasonError(null);
                              setRejecting(r);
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

      <Card title="Decided">
        {decided.length === 0 ? (
          <DataTablePlaceholder columns={DECIDED} emptyMessage="Nothing here yet." />
        ) : (
          <div className="sc-table-wrapper">
            <table className="sc-table">
              <thead>
                <tr>
                  {DECIDED.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {decided.map((r) => (
                  <tr key={r.id}>
                    {whoAndWhy(r)}
                    <td>
                      <Badge variant={r.status === 'APPROVED' ? 'success' : 'danger'}>
                        {r.status === 'APPROVED' ? 'Approved' : 'Rejected'}
                      </Badge>
                      <div className="sc-field__hint">
                        {r.status === 'APPROVED'
                          ? `Access time ends ${formatDateTime(r.expiresAt)}`
                          : r.rejectionReason}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {rejecting && (
        <Modal
          isOpen
          title={`Reject request from ${rejecting.doctorName}`}
          onClose={() => setRejecting(null)}
          footer={
            <>
              <Button variant="secondary" size="sm" onClick={() => setRejecting(null)}>
                Cancel
              </Button>
              <Button type="submit" form="reject-access" variant="danger" size="sm" disabled={saving}>
                Reject request
              </Button>
            </>
          }
        >
          <form id="reject-access" className="sc-stack-sm" onSubmit={handleReject} noValidate>
            <p>The doctor will see your reason. Their account is not affected.</p>
            <FormField id="reject-access-reason" label="Reason" required error={reasonError ?? undefined}>
              <Input
                id="reject-access-reason"
                maxLength={1000}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </FormField>
          </form>
        </Modal>
      )}
    </div>
  );
}
