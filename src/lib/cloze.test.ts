import { describe, expect, it } from 'vitest';
import { hasCloze, plainPreview, stripCloze } from './cloze';

describe('cloze', () => {
  it('detects hidden fragments', () => {
    expect(hasCloze('Ja {{mam}} psa')).toBe(true);
    expect(hasCloze('Ja mam psa')).toBe(false);
    expect(hasCloze('{{}}')).toBe(false);
  });

  it('is not affected by previous global matches', () => {
    expect(hasCloze('{{a}}')).toBe(true);
    expect(hasCloze('{{a}}')).toBe(true);
  });

  it('strips the markup but keeps the text', () => {
    expect(stripCloze('Ja {{mam}} {{psa}}')).toBe('Ja mam psa');
  });
});

describe('plainPreview', () => {
  it('removes markdown and cloze markup', () => {
    expect(plainPreview('**Теперішній час**\n- ja {{mam}}\n- ty _masz_\n\n# Тема')).toBe(
      'Теперішній час ja mam ty masz Тема',
    );
  });

  it('keeps plain text and intraword underscores', () => {
    expect(plainPreview('snake_case word')).toBe('snake_case word');
  });
});
