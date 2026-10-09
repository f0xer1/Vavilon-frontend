import { Group, Paper, Stack, Text } from '@mantine/core';
import { StageDots } from '../../components/blocks/StageDots';
import { StatusBadge } from '../../components/blocks/StatusBadge';
import { useSettings } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';
import { intervalForStage } from '../../lib/srs';

export function BlockSummary({ info, today }: { info: BlockInfo; today: Day }) {
  const t = useMessages();
  const settings = useSettings();
  const { block, progress, course } = info;
  const languages = `${t.format.languageName(block.frontLang)} → ${t.format.languageName(block.backLang)}`;
  const stageText =
    progress.stage > 0
      ? t.block.summary.stage(progress.stage, intervalForStage(progress.stage, settings))
      : t.block.summary.notLearned;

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
              {t.format.day(progress.dueOn)}
            </Text>
          )}
        </Group>
        {info.lastFirstTryPct !== null && info.lastCompletedOn && (
          <Text size="sm" c="dimmed">
            {t.block.summary.lastCompleted(
              t.format.relativeDay(info.lastCompletedOn, today),
              info.lastFirstTryPct,
            )}
          </Text>
        )}
      </Stack>
    </Paper>
  );
}
