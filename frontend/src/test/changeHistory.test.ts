import { describe, expect, it } from 'vitest';
import { describeChange } from '../features/radiation-safety/changeHistory';

describe('change history wording', () => {
  it('shows only what changed', () => {
    const view = describeChange(
      'Safety Demo: 22 mSv on 2026-10-28 (Demo reading) changed to 22 mSv on 2026-10-28 (Demo reading123)',
    );
    expect(view).toEqual({
      person: 'Safety Demo',
      type: 'Corrected',
      lines: ['Note: Demo reading → Demo reading123'],
    });
  });

  it('describes a deleted reading', () => {
    expect(describeChange('Safety Demo: deleted 1.5 mSv on 2026-10-28')).toEqual({
      person: 'Safety Demo',
      type: 'Deleted',
      lines: ['1.5 mSv on 28 Oct 2026'],
    });
  });
});
