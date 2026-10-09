import { describe, expect, it } from 'vitest';
import { countCloze, hasCloze, plainPreview, stripCloze } from './cloze';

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

describe('countCloze', () => {
  it('counts hidden fragments', () => {
    expect(countCloze('ja {{mam}}, ty {{masz}}')).toBe(2);
    expect(countCloze('bez luk')).toBe(0);
  });

  it('ignores fragments inside code, which stay visible', () => {
    expect(countCloze('ja {{mam}} `{{kod}}`')).toBe(1);
    expect(countCloze('```\n{{blok}}\n```\n- ty {{masz}}')).toBe(1);
  });
});

describe('plainPreview', () => {
  it('removes markdown and cloze markup', () => {
    expect(plainPreview('**Present tense**\n- ja {{mam}}\n- ty _masz_\n\n# Topic')).toBe(
      'Present tense ja mam ty masz Topic',
    );
  });

  it('keeps plain text and intraword underscores', () => {
    expect(plainPreview('snake_case word')).toBe('snake_case word');
  });
});
