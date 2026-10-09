import { Paper, Stack, Title } from '@mantine/core';
import { NoteContent } from '../../../components/notes/NoteContent';
import type { Item } from '../../../db/types';
import { hasCloze } from '../../../lib/cloze';

export function NoteFace({ note, revealed }: { note: Item; revealed: boolean }) {
  const showBody = revealed || hasCloze(note.back);
  return (
    <Paper withBorder p="md">
      <Stack>
        <Title order={3} ta="center">
          {note.front}
        </Title>
        {showBody && <NoteContent text={note.back} hideCloze={!revealed} />}
      </Stack>
    </Paper>
  );
}
