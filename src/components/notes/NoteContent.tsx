import { Typography } from '@mantine/core';
import Markdown from 'react-markdown';
import { remarkCloze } from '../../lib/remarkCloze';
import classes from './NoteContent.module.css';

const remarkPlugins = [remarkCloze];

export function NoteContent({ text, hideCloze = false }: { text: string; hideCloze?: boolean }) {
  return (
    <Typography>
      <div className={classes.note} data-hidden={hideCloze || undefined}>
        <Markdown remarkPlugins={remarkPlugins}>{text}</Markdown>
      </div>
    </Typography>
  );
}
