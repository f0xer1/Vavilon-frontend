import { Badge } from '@mantine/core';
import { type Day, relativeDay } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';
import { pluralize } from '../../lib/plural';

export function StatusBadge({ info, today }: { info: BlockInfo; today: Day }) {
  switch (info.status) {
    case 'new':
      return (
        <Badge variant="light" color="gray">
          New
        </Badge>
      );
    case 'scheduled':
      return (
        <Badge variant="light" color="gray">
          {info.progress.dueOn && relativeDay(info.progress.dueOn, today)}
        </Badge>
      );
    case 'due':
      return <Badge variant="light">Today</Badge>;
    case 'late':
      return (
        <Badge variant="light" color="orange">
          {pluralize(info.daysLate, 'day')} late
        </Badge>
      );
    case 'overdue':
      return (
        <Badge variant="light" color="red">
          Stage will reset
        </Badge>
      );
  }
}
