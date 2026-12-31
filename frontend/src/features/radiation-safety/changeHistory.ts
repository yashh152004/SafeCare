/** Turns the server's one-line change note into short, separate lines. */
export interface ChangeView {
  person: string;
  type: 'Corrected' | 'Deleted' | 'Changed';
  lines: string[];
}

const READING = String.raw`([\d.]+) mSv on (\d{4}-\d{2}-\d{2})(?: \(([\s\S]*?)\))?`;
const CORRECTED = new RegExp(`^([\\s\\S]*?): ${READING} changed to ${READING}$`);
const DELETED = new RegExp(`^([\\s\\S]*?): deleted ${READING}$`);

const day = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export function describeChange(details: string): ChangeView {
  const fixed = CORRECTED.exec(details);
  if (fixed) {
    const [, person, oldAmount, oldDate, oldNote = '', newAmount, newDate, newNote = ''] = fixed;
    const lines: string[] = [];
    if (oldAmount !== newAmount) lines.push(`Amount: ${oldAmount} mSv → ${newAmount} mSv`);
    if (oldDate !== newDate) lines.push(`Date: ${day(oldDate)} → ${day(newDate)}`);
    if (oldNote !== newNote) lines.push(`Note: ${oldNote || 'empty'} → ${newNote || 'empty'}`);
    if (lines.length === 0) lines.push('Saved with no changes');
    return { person, type: 'Corrected', lines };
  }

  const removed = DELETED.exec(details);
  if (removed) {
    const [, person, amount, date, note] = removed;
    const lines = [`${amount} mSv on ${day(date)}`];
    if (note) lines.push(`Note: ${note}`);
    return { person, type: 'Deleted', lines };
  }

  // Unknown wording: show it as it is, so nothing is hidden.
  return { person: '-', type: 'Changed', lines: [details] };
}
