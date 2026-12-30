import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessRequestsPage } from '@/features/approvals';
import { DoctorRecordsPage, PatientRecordsPage } from '@/features/medical-records';
import { checkFiles } from '@/features/medical-records/recordFiles';
import { apiClient } from '@/services/api';
import type { MedicalRecord } from '@/types';

const open: MedicalRecord = {
  id: 'r1',
  patientName: 'Patient A',
  doctorName: 'Dr Rao',
  title: 'Check-up',
  details: 'All fine.',
  files: [{ id: 'f1', fileName: 'scan.pdf', sizeBytes: 2048 }],
  restricted: false,
  access: 'OPEN',
  accessUntil: null,
  rejectionReason: null,
  canEdit: true,
  createdAt: '2027-01-05T05:00:00Z',
  updatedAt: '2027-01-05T05:00:00Z',
};
const locked: MedicalRecord = {
  ...open,
  id: 'r2',
  title: null,
  details: null,
  files: [],
  restricted: true,
  access: 'LOCKED',
  rejectionReason: 'Not needed',
  canEdit: false,
};

const get = vi.spyOn(apiClient, 'get');
const post = vi.spyOn(apiClient, 'post');
const put = vi.spyOn(apiClient, 'put');

function reply(records: MedicalRecord[]) {
  get.mockImplementation(async (url: string) => {
    if (url === '/medical-records/patients') return { data: [{ id: 'p1', fullName: 'Patient A' }] };
    if (url === '/medical-records') return { data: records };
    return { data: records.find((r) => url.endsWith(r.id)) };
  });
}

beforeEach(() => {
  get.mockReset();
  post.mockReset().mockResolvedValue({ data: { ...open, id: 'r1' } });
  put.mockReset().mockResolvedValue({ data: open });
});

describe('Medical records', () => {
  it('lets a patient open a record but not add or edit one', async () => {
    reply([{ ...open, canEdit: false }]);
    render(<PatientRecordsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Open' }));
    expect(await screen.findByText('All fine.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download scan.pdf' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back to records' }));
    expect(screen.queryByRole('button', { name: 'Add record' })).not.toBeInTheDocument();
  });

  it('adds a record and then its file', async () => {
    reply([]);
    render(<DoctorRecordsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Add record' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.click(box.getByRole('button', { name: 'Save record' }));
    expect(box.getByText('Choose a patient.')).toBeInTheDocument();

    await box.findByRole('option', { name: 'Patient A' });
    await userEvent.selectOptions(box.getByLabelText(/Patient/), 'p1');
    await userEvent.type(box.getByLabelText(/Title/), 'Check-up');
    await userEvent.type(box.getByLabelText(/Details/), 'All fine.');
    await userEvent.click(box.getByRole('checkbox'));
    await userEvent.upload(
      box.getByLabelText(/Add files/),
      new File(['%PDF-'], 'scan.pdf', { type: 'application/pdf' })
    );
    await userEvent.click(box.getByRole('button', { name: 'Save record' }));

    expect(await screen.findByText('The record is saved.')).toBeInTheDocument();
    expect(post.mock.calls.map((c) => c[0])).toEqual(['/medical-records', '/medical-records/r1/files']);
    expect(post.mock.calls[0]?.[1]).toEqual({
      patientId: 'p1',
      title: 'Check-up',
      details: 'All fine.',
      restricted: true,
    });
  });

  it('keeps the saved record when a file fails', async () => {
    reply([open]);
    render(<DoctorRecordsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Open' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.upload(
      box.getByLabelText(/Add files/),
      new File(['x'], 'bad.pdf', { type: 'application/pdf' })
    );
    post.mockRejectedValue(new Error('Only PDF, JPG and PNG files can be added.'));
    await userEvent.click(box.getByRole('button', { name: 'Save record' }));
    expect(await screen.findByText(/saved, but these files were not added.*bad.pdf/)).toBeInTheDocument();
    expect(put).toHaveBeenCalledTimes(1);
  });

  it('hides a restricted title and asks for a reason before requesting access', async () => {
    reply([locked]);
    render(<DoctorRecordsPage />);
    expect(await screen.findByText('Title hidden')).toBeInTheDocument();
    expect(screen.getByText('Request rejected: Not needed')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Request access' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.click(box.getByRole('button', { name: 'Send request' }));
    expect(post).not.toHaveBeenCalled();
    expect(box.getByText('Choose a reason.')).toBeInTheDocument();
    await userEvent.selectOptions(box.getByLabelText(/Reason/), 'Emergency care');
    reply([{ ...locked, access: 'PENDING', rejectionReason: null }]);
    await userEvent.click(box.getByRole('button', { name: 'Send request' }));
    expect(post.mock.calls[0]?.slice(0, 2)).toEqual([
      '/medical-records/r2/access-requests',
      { reason: 'Emergency care' },
    ]);
    expect(await screen.findByText('Waiting for admins')).toBeInTheDocument();
  });

  it('lets the doctor write a different reason with Other', async () => {
    reply([locked]);
    render(<DoctorRecordsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Request access' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.selectOptions(box.getByLabelText(/Reason/), 'Other');
    await userEvent.click(box.getByRole('button', { name: 'Send request' }));
    expect(box.getByText('Write your reason.')).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
    await userEvent.type(box.getByLabelText(/Your reason/), 'Comparing old scans');
    await userEvent.click(box.getByRole('button', { name: 'Send request' }));
    expect(post.mock.calls[0]?.[1]).toEqual({ reason: 'Comparing old scans' });
  });

  it('checks files before sending them', () => {
    const file = (name: string, size = 10) => {
      const f = new File(['x'], name);
      Object.defineProperty(f, 'size', { value: size });
      return f;
    };
    expect(checkFiles([file('a.PDF'), file('b.jpeg')], 0)).toBeNull();
    expect(checkFiles([file('a.docx')], 0)).toContain('a.docx');
    expect(checkFiles([file('a.pdf', 5 * 1024 * 1024 + 1)], 0)).toContain('5 MB');
    expect(checkFiles([file('a.pdf')], 5)).toContain('up to 5');
  });
});

describe('Admin access requests', () => {
  const request = {
    id: 'q1',
    status: 'PENDING',
    doctorName: 'Dr Mehta',
    patientName: 'Patient A',
    recordAuthorName: 'Dr Rao',
    recordCreatedAt: '2027-01-05T05:00:00Z',
    accessReason: 'Emergency care',
    approvalsCount: 1,
    requiredApprovals: 3,
    approvedBy: ['Admin One'],
    currentAdminDecision: null,
    rejectionReason: null,
    createdAt: '2027-01-05T05:00:00Z',
    expiresAt: null,
  };

  it('approves, and needs a reason to reject', async () => {
    get.mockResolvedValue({ data: [request] });
    post.mockResolvedValue({ data: { status: 'PENDING' } });
    render(<AccessRequestsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }));
    expect(await screen.findByText(/still needs the other admins/)).toBeInTheDocument();

    post.mockClear().mockResolvedValue({ data: { status: 'REJECTED' } });
    await userEvent.click(screen.getByRole('button', { name: 'Reject' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.click(box.getByRole('button', { name: 'Reject request' }));
    expect(post).not.toHaveBeenCalled();
    await userEvent.type(box.getByLabelText(/Reason/), 'Not enough detail');
    await userEvent.click(box.getByRole('button', { name: 'Reject request' }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/admin/approvals/q1/vote', {
        decision: 'REJECTED',
        reason: 'Not enough detail',
      })
    );
    expect(await screen.findByText('The request from Dr Mehta was rejected.')).toBeInTheDocument();
  });
});
