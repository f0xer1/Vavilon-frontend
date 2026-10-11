import { Button, Popover, Stack } from '@mantine/core';
import { IconLanguage } from '@tabler/icons-react';
import type { ReactElement } from 'react';
import { useMessages } from '../../i18n/context';
import type { Token } from '../../reading/segment';
import { WordDetails } from './WordDetails';

const POPOVER_WIDTH = 288;

interface WordPopoverProps {
  target: ReactElement;
  sentence: string;
  word: Token;
  sentenceShown: boolean;
  onToggleSentence: () => void;
  onClose: () => void;
}

export function WordPopover({
  target,
  sentence,
  word,
  sentenceShown,
  onToggleSentence,
  onClose,
}: WordPopoverProps) {
  const t = useMessages();
  return (
    <Popover
      opened
      onDismiss={onClose}
      position="top"
      withArrow
      shadow="md"
      radius="md"
      width={POPOVER_WIDTH}
      middlewares={{ flip: true, shift: true, inline: true }}
      returnFocus
    >
      <Popover.Target>{target}</Popover.Target>
      <Popover.Dropdown>
        <Stack gap="sm">
          <WordDetails sentence={sentence} word={word} />
          <Button
            variant="subtle"
            size="compact-sm"
            leftSection={<IconLanguage size={16} />}
            onClick={onToggleSentence}
          >
            {sentenceShown ? t.reading.word.hideSentence : t.reading.word.translateSentence}
          </Button>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
