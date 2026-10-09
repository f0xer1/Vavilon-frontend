import type { PhrasingContent, Root } from 'mdast';
import { findAndReplace } from 'mdast-util-find-and-replace';
import { CLOZE_PATTERN } from './cloze';

function clozeNode(text: string): PhrasingContent {
  return {
    type: 'emphasis',
    children: [{ type: 'text', value: text }],
    data: { hName: 'span', hProperties: { className: ['cloze'] } },
  };
}

export function remarkCloze() {
  return (tree: Root) => {
    findAndReplace(tree, [CLOZE_PATTERN, (_match: string, text: string) => clozeNode(text)]);
  };
}
