import { Group, Paper, Text } from '@mantine/core';
import { useMessages } from '../../../i18n/context';
import type { Messages } from '../../../i18n/messages';
import type { Day } from '../../../lib/day';
import type { SegmentResult } from '../../../lib/session';

const GOOD_RESULT_PCT = 80;

function scheduleDescription(t: Messages, result: SegmentResult, today: Day): string {
  const texts = t.session.result;
  if (!result.blockId) return texts.remindersDone;
  const schedule = result.schedule;
  if (!schedule?.counted) return texts.freePractice;
  if (!schedule.dueOn) return texts.counted;
  const nextReview = texts.nextReview(t.format.relativeDay(schedule.dueOn, today));
  return `${t.common.stage(schedule.stage)} · ${nextReview}`;
}

interface ResultRowProps {
  result: SegmentResult;
  blockTitle: string | undefined;
  today: Day;
}

export function ResultRow({ result, blockTitle, today }: ResultRowProps) {
  const t = useMessages();
  return (
    <Paper withBorder p="sm">
      <Group justify="space-between" wrap="nowrap">
        <Text fw={600} truncate>
          {blockTitle ?? t.session.reminders}
        </Text>
        <Text fw={600} c={result.firstTryPct >= GOOD_RESULT_PCT ? 'green' : 'orange'}>
          {result.firstTryPct}%
        </Text>
      </Group>
      <Text size="sm" c="dimmed">
        {scheduleDescription(t, result, today)}
      </Text>
    </Paper>
  );
}
