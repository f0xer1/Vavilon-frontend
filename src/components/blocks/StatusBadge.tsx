import { Badge } from '@mantine/core';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';

export function StatusBadge({ info, today }: { info: BlockInfo; today: Day }) {
  const t = useMessages();
  switch (info.status) {
    case 'new':
      return (
        <Badge variant="light" color="gray">
          {t.blocks.status.new}
        </Badge>
      );
    case 'scheduled':
      return (
        <Badge variant="light" color="gray">
          {info.progress.dueOn && t.format.relativeDay(info.progress.dueOn, today)}
        </Badge>
      );
    case 'due':
      return <Badge variant="light">{t.blocks.status.today}</Badge>;
    case 'late':
      return (
        <Badge variant="light" color="orange">
          {t.blocks.status.late(info.daysLate)}
        </Badge>
      );
    case 'overdue':
      return (
        <Badge variant="light" color="red">
          {t.blocks.status.willReset}
        </Badge>
      );
  }
}
