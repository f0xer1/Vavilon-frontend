import { Typography } from '@mantine/core';
import type { ComponentPropsWithoutRef } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { useMessages } from '../../i18n/context';
import { remarkCloze } from '../../lib/remarkCloze';
import classes from './NoteContent.module.css';

const remarkPlugins = [remarkCloze];

export interface ClozeReveal {
  isHidden: (index: number) => boolean;
  reveal: (index: number) => void;
}

interface NoteContentProps {
  text: string;
  cloze?: ClozeReveal;
}

type SpanProps = ComponentPropsWithoutRef<'span'> & { 'data-cloze'?: number | string };

function clozeComponents(cloze: ClozeReveal, revealLabel: string): Components {
  return {
    span({ node: _node, ...props }: SpanProps & { node?: unknown }) {
      const raw = props['data-cloze'];
      const index = raw === undefined ? null : Number(raw);
      if (index === null || !cloze.isHidden(index)) return <span {...props} />;
      return (
        <button
          type="button"
          className={classes.blank}
          aria-label={revealLabel}
          onClick={() => cloze.reveal(index)}
        >
          {props.children}
        </button>
      );
    },
  };
}

export function NoteContent({ text, cloze }: NoteContentProps) {
  const t = useMessages();
  const components = cloze ? clozeComponents(cloze, t.session.note.revealWord) : undefined;
  return (
    <Typography>
      <div className={classes.note} data-interactive={cloze ? true : undefined}>
        <Markdown remarkPlugins={remarkPlugins} components={components}>
          {text}
        </Markdown>
      </div>
    </Typography>
  );
}
