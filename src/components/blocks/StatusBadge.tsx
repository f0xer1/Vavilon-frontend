import { Badge } from '@mantine/core';
import { type Day, relativeDay } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';

export function StatusBadge({ info, today }: { info: BlockInfo; today: Day }) {
  switch (info.status) {
    case 'new':
      return (
        <Badge variant="light" color="gray">
          Новий
        </Badge>
      );
    case 'scheduled':
      return (
        <Badge variant="light" color="gray">
          {info.progress.dueOn && relativeDay(info.progress.dueOn, today)}
        </Badge>
      );
    case 'due':
      return <Badge variant="light">Сьогодні</Badge>;
    case 'late':
      return (
        <Badge variant="light" color="orange">
          Запізнення {info.daysLate} дн.
        </Badge>
      );
    case 'overdue':
      return (
        <Badge variant="light" color="red">
          Етап скинеться
        </Badge>
      );
  }
}
