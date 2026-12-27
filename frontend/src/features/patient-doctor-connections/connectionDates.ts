/** Dates are always shown and entered in Indian time, whatever the computer is set to. */
const timeZone = 'Asia/Kolkata';

/** For example: 5 January 2027, 10:30 am */
export function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  const day = date.toLocaleDateString('en-IN', {
    timeZone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const time = date.toLocaleTimeString('en-IN', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${day}, ${time}`;
}

/** For date boxes: 2027-01-05 */
export function toDateInput(value: Date | string): string {
  return new Date(value).toLocaleDateString('en-CA', { timeZone });
}

/** For time boxes: 10:30 */
export function toTimeInput(value: Date | string): string {
  return new Date(value).toLocaleTimeString('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  });
}
