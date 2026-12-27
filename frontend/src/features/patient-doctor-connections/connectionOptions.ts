/** Reasons for ending a connection. "Other" is added at the end. Add or remove lines here. */
export const END_REASONS = {
  PATIENT: [
    'Treatment is finished',
    'Moving to another city',
    'Changing to another doctor',
    'Appointment times do not suit me',
    'Connected by mistake',
  ],
  DOCTOR: [
    'Treatment is finished',
    'Referred to another doctor',
    'Patient missed appointments',
    'No longer available',
    'Connected by mistake',
  ],
};
