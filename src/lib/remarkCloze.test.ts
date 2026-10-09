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
      '{"type":"text","value":"ja "},{"type":"element","tagName":"span","properties":{"className":["cloze"]},"children":[{"type":"text","value":"mam"}]},{"type":"text","value":" psa"}',
    );
  });

  it('leaves text without fragments alone', async () => {
    expect(await toHast('ja mam')).not.toContain('cloze');
  });
});
