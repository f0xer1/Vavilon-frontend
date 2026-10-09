import { Button, EmptyState } from '@mantine/core';
import { IconMoodHappy } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import { type BlockInfo, nextReview } from '../../lib/overview';

export function AllDoneState({ infos, today }: { infos: BlockInfo[]; today: Day }) {
  const navigate = useNavigate();
  const t = useMessages();

  if (infos.length === 0) {
    return (
      <EmptyState
        icon={<IconMoodHappy />}
        title={t.today.allDone.emptyTitle}
        description={t.today.allDone.emptyDescription}
      >
        <Button onClick={() => navigate('/library')}>{t.today.allDone.goToLibrary}</Button>
      </EmptyState>
    );
  }

  const next = nextReview(infos);
  return (
    <EmptyState
      icon={<IconMoodHappy />}
      title={t.today.allDone.title}
      description={
        next
          ? t.today.allDone.nextReview(
              t.format.relativeDay(next.day, today),
              t.common.counts.blocks(next.blockCount),
            )
          : t.today.allDone.nothingScheduled
      }
    />
  );
}
