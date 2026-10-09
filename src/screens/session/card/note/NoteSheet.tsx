import { Group, Text, Title } from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
import { NoteContent } from '../../../../components/notes/NoteContent';
import type { Item } from '../../../../db/types';
import { useMessages } from '../../../../i18n/context';
import deckClasses from '../deck/Deck.module.css';
import classes from './NoteSheet.module.css';
import type { ClozeRevealState } from './useClozeReveal';

export function NoteSheet({ note, cloze }: { note: Item; cloze: ClozeRevealState }) {
  const t = useMessages();
  const veiled = !cloze.hasBlanks && !cloze.allShown;

  return (
    <div className={`${deckClasses.surface} ${classes.sheet}`} data-swipeable={cloze.allShown}>
      <Group gap="xxs" className={classes.label}>
        <IconNotes size={16} />
        <Text size="xs" fw={700} tt="uppercase">
          {t.session.note.label}
        </Text>
      </Group>
      <Title order={3} className={classes.title}>
        {note.front}
      </Title>
      <div className={classes.body} data-veiled={veiled}>
        <div inert={veiled}>
          <NoteContent text={note.back} cloze={cloze.hasBlanks ? cloze : undefined} />
        </div>
        {veiled && (
          <button type="button" className={classes.veil} onClick={cloze.revealAll}>
            {t.session.note.showText}
          </button>
        )}
      </div>
    </div>
  );
}
