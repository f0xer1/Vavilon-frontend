import { Badge, Text } from '@mantine/core';
import { upperFirst } from '@mantine/hooks';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';

export type BlockStatusDetail = 'full' | 'date' | 'warnings';

interface BlockStatusProps {
  info: BlockInfo;
  today: Day;
  detail?: BlockStatusDetail;
}

export function BlockStatus({ info, today, detail = 'full' }: BlockStatusProps) {
  const t = useMessages();
  const { status, progress } = info;
  if (status === 'late') {
    return (
      <Badge variant="light" color="orange">
        {t.blocks.status.late(info.daysLate)}
      </Badge>
    );
  }
  if (status === 'overdue') {
    return (
      <Badge variant="light" color="red">
        {t.blocks.status.willReset}
      </Badge>
    );
  }
  if (detail === 'warnings') return null;
  if (detail === 'date') {
    return progress.dueOn ? (
      <Text size="sm" c="dimmed">
        {t.format.day(progress.dueOn)}
      </Text>
    ) : null;
  }
  if (status === 'due') {
    return (
      <Text size="sm" fw={600} c="var(--mantine-primary-color-filled)">
        {t.blocks.status.today}
      </Text>
    );
  }
  return (
    <Text size="sm" c="dimmed">
      {status === 'scheduled' && progress.dueOn
        ? upperFirst(t.format.relativeDay(progress.dueOn, today))
        : t.blocks.status.new}
    </Text>
  );
}
