import { Button, EmptyState } from '@mantine/core';
import { IconMoodHappy } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { type Day, relativeDay } from '../../lib/day';
import { type BlockInfo, nextReview } from '../../lib/overview';
import { pluralize } from '../../lib/plural';

export function AllDoneState({ infos, today }: { infos: BlockInfo[]; today: Day }) {
  const navigate = useNavigate();

  if (infos.length === 0) {
    return (
      <EmptyState
        icon={<IconMoodHappy />}
        title="Nothing here yet"
        description="Create a course or a block in the library and add your first cards."
      >
        <Button onClick={() => navigate('/library')}>Go to library</Button>
      </EmptyState>
    );
  }

  const next = nextReview(infos);
  return (
    <EmptyState
      icon={<IconMoodHappy />}
      title="All done for today"
      description={
        next
          ? `Next review: ${relativeDay(next.day, today)} (${pluralize(next.blockCount, 'block')})`
          : 'Learn new blocks or do some free practice in the library.'
      }
    />
  );
}
