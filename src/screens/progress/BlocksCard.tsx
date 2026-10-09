import { Badge, Divider, Group, Paper, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconSeeding } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';
import { intervalForStage, type SrsSettings } from '../../lib/srs';
import { masteredStage, type WeeklyPoint } from '../../lib/stats';
import { MasteredChart } from './MasteredChart';
import { StepStairs } from './StepStairs';

interface BlocksCardProps {
  counts: number[];
  history: WeeklyPoint[];
  settings: SrsSettings;
}

const WEEKS_FOR_GAIN = 4;

export function BlocksCard({ counts, history, settings }: BlocksCardProps) {
  const t = useMessages();
  const total = counts.reduce((sum, count) => sum + count, 0);
  const mastered = counts[masteredStage(settings)] ?? 0;
  const latest = history.at(-1)?.count ?? 0;
  const earlier = history.at(-1 - WEEKS_FOR_GAIN)?.count ?? history[0]?.count ?? 0;
  const gained = latest - earlier;

  return (
    <Paper withBorder p="md">
      <Stack gap="sm">
        <Group justify="space-between" align="baseline">
          <Title order={5}>{t.progress.blocks.title}</Title>
          <Text size="xs" c="dimmed">
            {t.progress.blocks.count(total)}
          </Text>
        </Group>
        <Group gap="xs" align="baseline">
          <Text fz="h1" fw={700} lh="h1" c="green">
            {mastered}
          </Text>
          <Text fw={700}>{t.progress.blocks.masteredOf(total)}</Text>
        </Group>
        <StepStairs counts={counts} settings={settings} />
        <Text size="xs" c="dimmed">
          {t.progress.blocks.caption}
        </Text>
        <Divider />
        {history.length > 1 && mastered > 0 ? (
          <>
            <Group justify="space-between" align="baseline">
              <Text size="sm" fw={700}>
                {t.progress.blocks.overTime}
              </Text>
              {gained > 0 && (
                <Badge variant="light" color="green">
                  {t.progress.blocks.gained(gained)}
                </Badge>
              )}
            </Group>
            <MasteredChart points={history} />
          </>
        ) : (
          <Group wrap="nowrap" align="flex-start" gap="sm">
            <ThemeIcon variant="light" color="green" radius="xl">
              <IconSeeding size={18} />
            </ThemeIcon>
            <Stack gap="xxs">
              <Text size="sm" fw={700}>
                {t.progress.blocks.noMastered}
              </Text>
              <Text size="sm" c="dimmed">
                {t.progress.blocks.noMasteredHint(
                  intervalForStage(settings.intervals.length, settings),
                )}
              </Text>
            </Stack>
          </Group>
        )}
      </Stack>
    </Paper>
  );
}
