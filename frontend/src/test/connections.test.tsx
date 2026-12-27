import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SpecialisationField } from '@/components/forms';
import { matchesSpecialisation, OTHER } from '@/constants/specialisations';
import { formatDateTime, toDateInput, toTimeInput } from '@/features/patient-doctor-connections/connectionDates';
import {
  ConnectionRequestsPage,
  DoctorSearchPage,
  PatientManagementPage,
} from '@/features/patient-doctor-connections';
import { apiClient } from '@/services/api';
import type { PatientDoctorConnection } from '@/types';

const pending: PatientDoctorConnection = {
  id: 'c1',
  status: 'PENDING',
  patientName: 'Patient A',
  doctorName: 'Dr Rao',
  doctorSpecialisation: 'Radiology',
  doctorOrganisation: 'Demo Hospital',
  requestedAt: '2026-12-27T09:00:00Z',
  decidedAt: null,
  appointmentAt: null,
  endedBy: null,
  endReason: null,
  endedAt: null,
};
const accepted: PatientDoctorConnection = {
  ...pending,
  status: 'ACCEPTED',
  decidedAt: '2026-12-28T09:00:00Z',
  appointmentAt: '2027-01-05T05:00:00Z',
};

const get = vi.spyOn(apiClient, 'get');
const post = vi.spyOn(apiClient, 'post');
const patch = vi.spyOn(apiClient, 'patch');

beforeEach(() => {
  get.mockReset();
  post.mockReset().mockResolvedValue({ data: pending });
  patch.mockReset().mockResolvedValue({ data: accepted });
});

describe('Patient-doctor connections', () => {
  it('shows and fills dates in Indian time', () => {
    expect(formatDateTime('2027-01-05T05:00:00Z')).toBe('5 January 2027, 10:30 am');
    expect(toDateInput('2027-01-05T20:00:00Z')).toBe('2027-01-06');
    expect(toTimeInput('2027-01-05T18:45:00Z')).toBe('00:15');
  });

  it('finds whole words only, and puts unlisted specialisations under Other', () => {
    expect(matchesSpecialisation('cardiology', 'Cardiology')).toBe(true);
    expect(matchesSpecialisation('Neurology', 'Urology')).toBe(false);
    expect(matchesSpecialisation('Space medicine', OTHER)).toBe(true);
    expect(matchesSpecialisation('Radiology', OTHER)).toBe(false);
  });

  it('lets a patient filter doctors and send a request', async () => {
    const doctor = {
      id: 'd1',
      fullName: 'Dr Rao',
      specialisation: 'Radiology',
      qualification: 'MD',
      organisation: 'Demo Hospital',
      connectionStatus: null,
    };
    const skin = { ...doctor, id: 'd2', fullName: 'Dr Iyer', specialisation: 'Dermatology' };
    get.mockResolvedValue({ data: [doctor, skin] });
    render(<DoctorSearchPage />);

    expect(await screen.findByText('Dr Iyer')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Specialisation'), 'Radiology');
    expect(screen.getByText('Dr Rao')).toBeInTheDocument();
    expect(screen.queryByText('Dr Iyer')).not.toBeInTheDocument();

    get.mockResolvedValue({ data: [{ ...doctor, connectionStatus: 'PENDING' }] });
    await userEvent.click(screen.getByRole('button', { name: 'Send request' }));

    expect(post.mock.calls[0]?.slice(0, 2)).toEqual(['/connections/requests', { doctorId: 'd1' }]);
    expect(await screen.findByText('Pending')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send request' })).not.toBeInTheDocument();
  });

  it('asks the doctor for a date and time before accepting', async () => {
    get.mockResolvedValue({ data: [pending] });
    render(<PatientManagementPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Accept' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.click(box.getByRole('button', { name: 'Confirm' }));
    expect(box.getByRole('alert')).toHaveTextContent('Choose the appointment date and time.');
    expect(patch).not.toHaveBeenCalled();

    await userEvent.type(box.getByLabelText(/Appointment date/), '2027-01-05');
    await userEvent.type(box.getByLabelText(/Appointment time/), '10:30');
    get.mockResolvedValue({ data: [accepted] });
    await userEvent.click(box.getByRole('button', { name: 'Confirm' }));

    expect(patch.mock.calls[0]?.slice(0, 2)).toEqual([
      '/connections/c1/decision',
      { decision: 'ACCEPTED', appointmentAt: '2027-01-05T10:30' },
    ]);
    expect(await screen.findByText('5 January 2027, 10:30 am')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the box open and shows the reason when the time is taken', async () => {
    get.mockResolvedValue({ data: [accepted] });
    patch.mockRejectedValue(new Error('You already have an appointment at this date and time.'));
    render(<PatientManagementPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Change appointment' }));
    const box = within(screen.getByRole('dialog'));
    expect(box.getByLabelText(/Appointment date/)).toHaveValue('2027-01-05');
    expect(box.getByLabelText(/Appointment time/)).toHaveValue('10:30');
    await userEvent.click(box.getByRole('button', { name: 'Confirm' }));
    expect(await box.findByRole('alert')).toHaveTextContent('You already have an appointment');
  });

  it('shows the patient the appointment and needs a reason to end', async () => {
    get.mockResolvedValue({ data: [accepted] });
    render(<ConnectionRequestsPage />);
    expect(await screen.findByText('5 January 2027, 10:30 am')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'End connection' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.click(box.getByRole('button', { name: 'End connection' }));
    expect(patch).not.toHaveBeenCalled();

    await userEvent.selectOptions(box.getByLabelText(/^Reason/), 'Other');
    await userEvent.click(box.getByRole('button', { name: 'End connection' }));
    expect(box.getByRole('alert')).toHaveTextContent('Write your reason.');
    expect(patch).not.toHaveBeenCalled();
    await userEvent.type(box.getByLabelText(/Your reason/), 'Moving away');
    await userEvent.click(box.getByRole('button', { name: 'End connection' }));
    await waitFor(() =>
      expect(patch.mock.calls[0]?.slice(0, 2)).toEqual([
        '/connections/c1/end',
        { reason: 'Moving away' },
      ])
    );
  });
});

describe('Ending from the doctor side', () => {
  it('sends the reason chosen from the dropdown', async () => {
    get.mockResolvedValue({ data: [accepted] });
    render(<PatientManagementPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'End connection' }));
    const box = within(screen.getByRole('dialog'));
    await userEvent.selectOptions(box.getByLabelText(/^Reason/), 'Referred to another doctor');
    await userEvent.click(box.getByRole('button', { name: 'End connection' }));
    expect(patch.mock.calls[0]?.[1]).toEqual({ reason: 'Referred to another doctor' });
  });
});

describe('Specialisation field for sign-up and profile', () => {
  function Harness({ start = '' }: { start?: string }) {
    const [value, setValue] = useState(start);
    return (
      <>
        <SpecialisationField id="spec" value={value} onChange={setValue} />
        <output>{value}</output>
      </>
    );
  }

  it('uses the chosen item, or what is typed after choosing Other', async () => {
    render(<Harness />);
    const list = screen.getByLabelText('Specialisation');
    await userEvent.selectOptions(list, 'Cardiology');
    expect(screen.getByRole('status')).toHaveTextContent('Cardiology');

    await userEvent.selectOptions(list, 'Other');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await userEvent.type(screen.getByLabelText('Your specialisation'), 'Urology and more');
    expect(screen.getByRole('status')).toHaveTextContent('Urology and more');
  });

  it('keeps an older unlisted specialisation under Other', () => {
    render(<Harness start="Space medicine" />);
    expect(screen.getByLabelText('Specialisation')).toHaveValue('Other');
    expect(screen.getByLabelText('Your specialisation')).toHaveValue('Space medicine');
  });
});
