import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';
import { remarkCloze } from './remarkCloze';

async function toHast(markdown: string) {
  const processor = unified().use(remarkParse).use(remarkCloze).use(remarkRehype);
  return JSON.stringify(await processor.run(processor.parse(markdown)), (key, value) =>
    key === 'position' ? undefined : value,
  );
}

describe('remarkCloze', () => {
  it('wraps hidden fragments in span.cloze', async () => {
    const hast = await toHast('- ja {{mam}} psa');
    expect(hast).toContain(
      '{"type":"text","value":"ja "},{"type":"element","tagName":"span","properties":{"className":["cloze"],"dataCloze":0},"children":[{"type":"text","value":"mam"}]},{"type":"text","value":" psa"}',
    );
  });

  it('numbers fragments in reading order', async () => {
    const hast = await toHast('# {{być}}\n\n- ja {{jestem}}\n- ty {{jesteś}}');
    const indexes = [...hast.matchAll(/"dataCloze":(\d+)/g)].map((match) => Number(match[1]));
    expect(indexes).toEqual([0, 1, 2]);
  });

  it('leaves text without fragments alone', async () => {
    expect(await toHast('ja mam')).not.toContain('cloze');
  });
});
