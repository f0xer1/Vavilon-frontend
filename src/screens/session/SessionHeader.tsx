import { CloseButton, Group, Progress, Text } from '@mantine/core';
import { useNavigate } from 'react-router';
import type { Block } from '../../db/types';
import { type CurrentCard, roundProgress, type Session } from '../../lib/session';
import classes from './Session.module.css';

interface SessionHeaderProps {
  session: Session;
  card: CurrentCard;
  blocks: Map<string, Block>;
}

function headerLabel({ session, card, blocks }: SessionHeaderProps): string {
  const blockTitle = card.segment.blockId ? blocks.get(card.segment.blockId)?.title : undefined;
  const segmentCount = session.segments.length;
  return [
    blockTitle ?? 'Нагадування',
    segmentCount > 1 ? `${card.segmentIndex + 1}/${segmentCount}` : null,
    card.segment.round > 1 ? `коло ${card.segment.round}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function SessionHeader(props: SessionHeaderProps) {
  const navigate = useNavigate();
  const { shown, total } = roundProgress(props.card.segment);
  return (
    <div className={classes.header}>
      <Group justify="space-between" wrap="nowrap" mb={6}>
        <Text size="sm" c="dimmed" truncate>
          {headerLabel(props)}
        </Text>
        <Group gap="xs" wrap="nowrap">
          <Text size="sm" c="dimmed">
            {shown + 1}/{total}
          </Text>
          <CloseButton aria-label="Вийти" onClick={() => navigate('/')} />
        </Group>
      </Group>
      <Progress value={(shown / total) * 100} size="sm" />
    </div>
  );
}
