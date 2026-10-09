import { Group, Paper, Text } from '@mantine/core';
import { IconArrowUpRight } from '@tabler/icons-react';
import { levelLabel } from '../../../components/session/levelLabel';
import type { Block } from '../../../db/types';
import { useMessages } from '../../../i18n/context';
import type { Messages } from '../../../i18n/messages';
import type { Day } from '../../../lib/day';
import type { Level } from '../../../lib/level';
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
  block: Block | undefined;
  nextLevel: Level | undefined;
  today: Day;
}

export function ResultRow({ result, block, nextLevel, today }: ResultRowProps) {
  const t = useMessages();
  return (
    <Paper withBorder p="sm">
      <Group justify="space-between" wrap="nowrap">
        <Text fw={600} truncate>
          {block?.title ?? t.session.reminders}
        </Text>
        <Text fw={600} c={result.firstTryPct >= GOOD_RESULT_PCT ? 'green' : 'orange'}>
          {result.firstTryPct}%
        </Text>
      </Group>
      <Text size="sm" c="dimmed">
        {scheduleDescription(t, result, today)}
      </Text>
      {nextLevel !== undefined && (
        <Group gap={4} wrap="nowrap" mt={4}>
          <IconArrowUpRight size={16} />
          <Text size="sm" fw={600}>
            {t.session.result.nextTime(levelLabel(t, block ?? null, nextLevel))}
          </Text>
        </Group>
      )}
    </Paper>
  );
}
