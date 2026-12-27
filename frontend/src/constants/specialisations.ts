/** Doctor specialisations for every dropdown. Add or remove lines here. */
export const OTHER = 'Other';

export const SPECIALISATIONS = [
  'Anaesthesiology',
  'Cardiology',
  'Dentistry',
  'Dermatology',
  'Emergency Medicine',
  'Endocrinology',
  'ENT',
  'Gastroenterology',
  'General Medicine',
  'General Surgery',
  'Gynaecology',
  'Nephrology',
  'Neurology',
  'Neurosurgery',
  'Nuclear Medicine',
  'Oncology',
  'Ophthalmology',
  'Orthopaedics',
  'Paediatrics',
  'Pathology',
  'Psychiatry',
  'Pulmonology',
  'Radiology',
  'Urology',
];

/** Whole words only, so that Urology does not also find Neurology. */
function mentions(specialisation: string, choice: string): boolean {
  return new RegExp(`\\b${choice}\\b`, 'i').test(specialisation);
}

/** "Other" finds doctors whose specialisation is not in the list above. */
export function matchesSpecialisation(specialisation: string | null, choice: string): boolean {
  const text = specialisation ?? '';
  return choice === OTHER
    ? !SPECIALISATIONS.some((item) => mentions(text, item))
    : mentions(text, choice);
}
