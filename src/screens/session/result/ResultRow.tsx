import { Group, Paper, Text } from '@mantine/core';
import { type Day, relativeDay } from '../../../lib/day';
import type { SegmentResult } from '../../../lib/session';

const GOOD_RESULT_PCT = 80;

function scheduleDescription(result: SegmentResult, today: Day): string {
  if (!result.blockId) return 'Нагадування виконано';
  const schedule = result.schedule;
  if (!schedule?.counted) return 'Вільна практика — розклад не змінився';
  if (!schedule.dueOn) return 'Зараховано';
  return `Етап ${schedule.stage} · наступне повторення ${relativeDay(schedule.dueOn, today)}`;
}

interface ResultRowProps {
  result: SegmentResult;
  blockTitle: string | undefined;
  today: Day;
}

export function ResultRow({ result, blockTitle, today }: ResultRowProps) {
  return (
    <Paper withBorder p="sm">
      <Group justify="space-between" wrap="nowrap">
        <Text fw={600} truncate>
          {blockTitle ?? 'Нагадування'}
        </Text>
        <Text fw={600} c={result.firstTryPct >= GOOD_RESULT_PCT ? 'green' : 'orange'}>
          {result.firstTryPct}%
        </Text>
      </Group>
      <Text size="sm" c="dimmed">
        {scheduleDescription(result, today)}
      </Text>
    </Paper>
  );
}
