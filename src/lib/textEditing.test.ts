import { describe, expect, it } from 'vitest';
import { wrapSelection } from './textEditing';

describe('wrapSelection', () => {
  it('wraps the selected text', () => {
    expect(wrapSelection('Ja mam psa', 3, 6, '{{', '}}')).toEqual({
      text: 'Ja {{mam}} psa',
      selectionStart: 5,
      selectionEnd: 8,
    });
  });

  it('inserts an empty pair without selection', () => {
    expect(wrapSelection('ab', 1, 1, '**', '**')).toEqual({
      text: 'a****b',
      selectionStart: 3,
      selectionEnd: 3,
    });
  });
});
