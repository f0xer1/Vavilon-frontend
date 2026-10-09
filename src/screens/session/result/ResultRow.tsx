import { Box, Group, RingProgress, Text } from '@mantine/core';
import { IconArrowUpRight } from '@tabler/icons-react';
import { levelLabel } from '../../../components/session/levelLabel';
import type { Block } from '../../../db/types';
import { useMessages } from '../../../i18n/context';
import type { Messages } from '../../../i18n/messages';
import type { Day } from '../../../lib/day';
import type { Level } from '../../../lib/level';
import type { SegmentResult } from '../../../lib/session';

const GOOD_RESULT_PCT = 80;
const RING_SIZE = 56;
const RING_THICKNESS = 5;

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
  const color = result.firstTryPct >= GOOD_RESULT_PCT ? 'green' : 'orange';
  return (
    <Group wrap="nowrap" gap="sm" py="sm" px="md">
      <Box flex={1} miw={0}>
        <Text fw={600} truncate>
          {block?.title ?? t.session.reminders}
        </Text>
        <Text size="sm" c="dimmed">
          {scheduleDescription(t, result, today)}
        </Text>
        {nextLevel !== undefined && (
          <Group gap="xxs" wrap="nowrap" mt="xxs" c="var(--mantine-primary-color-filled)">
            <IconArrowUpRight size={16} />
            <Text size="sm" fw={600}>
              {t.session.result.nextTime(levelLabel(t, block ?? null, nextLevel))}
            </Text>
          </Group>
        )}
      </Box>
      <RingProgress
        size={RING_SIZE}
        thickness={RING_THICKNESS}
        roundCaps
        sections={[{ value: result.firstTryPct, color }]}
        label={
          <Text size="xs" fw={700} ta="center">
            {result.firstTryPct}%
          </Text>
        }
      />
    </Group>
  );
}
