import { Group, Paper, Stack, Text, UnstyledButton } from '@mantine/core';
import type { ReactNode } from 'react';
import { useMessages } from '../../i18n/context';
import type { Messages } from '../../i18n/messages';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';
import { StageDots } from './StageDots';
import { StatusBadge } from './StatusBadge';

interface BlockRowProps {
  info: BlockInfo;
  today: Day;
  onClick: () => void;
  showCourse?: boolean;
  trailing?: ReactNode;
}

function blockDetails(t: Messages, info: BlockInfo, showCourse: boolean): string {
  return [
    showCourse ? info.course?.title : undefined,
    t.common.counts.items(info.itemCount),
    info.lastFirstTryPct === null ? undefined : `${info.lastFirstTryPct}%`,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function BlockRow({ info, today, onClick, showCourse = true, trailing }: BlockRowProps) {
  const t = useMessages();
  return (
    <Paper withBorder radius="md">
      <Group wrap="nowrap" gap="xs" pr={trailing ? 'xs' : 0}>
        <UnstyledButton onClick={onClick} p="sm" style={{ flex: 1, minWidth: 0 }}>
          <Stack gap={6}>
            <Group justify="space-between" wrap="nowrap" gap="xs">
              <Text fw={600} truncate>
                {info.block.title}
              </Text>
              <StatusBadge info={info} today={today} />
            </Group>
            <Group justify="space-between" wrap="nowrap" gap="xs">
              <Text size="sm" c="dimmed" truncate>
                {blockDetails(t, info, showCourse)}
              </Text>
              <StageDots stage={info.progress.stage} />
            </Group>
          </Stack>
        </UnstyledButton>
        {trailing}
      </Group>
    </Paper>
  );
}
