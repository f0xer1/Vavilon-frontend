import { Button, EmptyState } from '@mantine/core';
import { IconMoodHappy } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { type Day, relativeDay } from '../../lib/day';
import { type BlockInfo, nextReview } from '../../lib/overview';

export function AllDoneState({ infos, today }: { infos: BlockInfo[]; today: Day }) {
  const navigate = useNavigate();

  if (infos.length === 0) {
    return (
      <EmptyState
        icon={<IconMoodHappy />}
        title="Тут поки порожньо"
        description="Створи курс або блок у бібліотеці й додай перші картки."
      >
        <Button onClick={() => navigate('/library')}>До бібліотеки</Button>
      </EmptyState>
    );
  }

  const next = nextReview(infos);
  return (
    <EmptyState
      icon={<IconMoodHappy />}
      title="На сьогодні все"
      description={
        next
          ? `Наступне повторення — ${relativeDay(next.day, today)} (${next.blockCount} бл.)`
          : 'Можна вчити нові блоки або практикуватись у бібліотеці.'
      }
    />
  );
}
