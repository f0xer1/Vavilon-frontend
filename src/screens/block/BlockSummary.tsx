import { Group, Paper, Stack, Text } from '@mantine/core';
import { StageDots } from '../../components/blocks/StageDots';
import { StatusBadge } from '../../components/blocks/StatusBadge';
import { useSettings } from '../../db/hooks';
import { type Day, formatDay, relativeDay } from '../../lib/day';
import { languageName } from '../../lib/languages';
import type { BlockInfo } from '../../lib/overview';
import { pluralize } from '../../lib/plural';
import { intervalForStage } from '../../lib/srs';

export function BlockSummary({ info, today }: { info: BlockInfo; today: Day }) {
  const settings = useSettings();
  const { block, progress, course } = info;
  const languages = `${languageName(block.frontLang)} → ${languageName(block.backLang)}`;
  const stageText =
    progress.stage > 0
      ? `Stage ${progress.stage} · every ${pluralize(intervalForStage(progress.stage, settings), 'day')}`
      : 'Not learned yet';

  return (
    <Paper withBorder p="md">
      <Stack gap="xs">
        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            {course ? `${languages} · ${course.title}` : languages}
          </Text>
          <StatusBadge info={info} today={today} />
        </Group>
        <Group justify="space-between">
          <Group gap="xs">
            <StageDots stage={progress.stage} />
            <Text size="sm" c="dimmed">
              {stageText}
            </Text>
          </Group>
          {progress.dueOn && (
            <Text size="sm" fw={500}>
              {formatDay(progress.dueOn)}
            </Text>
          )}
        </Group>
        {info.lastFirstTryPct !== null && info.lastCompletedOn && (
          <Text size="sm" c="dimmed">
            Last completed {relativeDay(info.lastCompletedOn, today)}: {info.lastFirstTryPct}% on
            the first try
          </Text>
        )}
      </Stack>
    </Paper>
  );
}
