import { ActionIcon, Button, Group } from '@mantine/core';
import { IconArrowBackUp, IconCheck, IconX } from '@tabler/icons-react';
import { useMessages } from '../../../i18n/context';
import type { RoundTally } from '../../../lib/session';
import classes from './AnswerControls.module.css';

interface AnswerControlsProps {
  tally: RoundTally;
  progress: number;
  onAnswer: (known: boolean) => void;
  onUndo?: () => void;
}

const emphasis = (amount: number) => ({ transform: `scale(${1 + 0.15 * Math.max(0, amount)})` });

export function AnswerControls({ tally, progress, onAnswer, onUndo }: AnswerControlsProps) {
  const t = useMessages();
  return (
    <Group justify="space-between" wrap="nowrap">
      <Button
        className={classes.tally}
        style={emphasis(-progress)}
        size="lg"
        radius="xl"
        color="red"
        variant="light"
        leftSection={<IconX size={22} />}
        aria-label={`${t.session.flip.didntKnow}: ${tally.missed}`}
        onClick={() => onAnswer(false)}
      >
        {tally.missed}
      </Button>
      <ActionIcon
        size="xl"
        radius="xl"
        variant="subtle"
        color="gray"
        style={{ visibility: onUndo ? 'visible' : 'hidden' }}
        aria-label={t.session.swipe.undo}
        onClick={onUndo}
      >
        <IconArrowBackUp size={24} />
      </ActionIcon>
      <Button
        className={classes.tally}
        style={emphasis(progress)}
        size="lg"
        radius="xl"
        color="green"
        variant="light"
        rightSection={<IconCheck size={22} />}
        aria-label={`${t.session.flip.knewIt}: ${tally.known}`}
        onClick={() => onAnswer(true)}
      >
        {tally.known}
      </Button>
    </Group>
  );
}
