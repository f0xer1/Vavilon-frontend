import { Divider, Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconFlame } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { Streaks } from '../../lib/overview';
import type { ReviewSummary } from '../../lib/stats';

interface StreakCardProps {
  streaks: Streaks;
  summary: ReviewSummary;
  atRisk: boolean;
  firstDay: Day;
  today: Day;
}

export function StreakCard({ streaks, summary, atRisk, firstDay, today }: StreakCardProps) {
  const t = useMessages();
  const sameYear = firstDay.slice(0, 4) === today.slice(0, 4);
  return (
    <Paper withBorder p="md">
      <Stack gap="sm">
        <Group wrap="nowrap" gap="md">
          <ThemeIcon size={56} radius="xl" variant="light" color={atRisk ? 'gray' : 'orange'}>
            <IconFlame size={30} />
          </ThemeIcon>
          <Stack gap={2} style={{ minWidth: 0 }}>
            <Text fz={34} fw={800} lh={1}>
              {streaks.current}{' '}
              <Text span fz="sm" fw={400} c="dimmed">
                {t.progress.streak.dayStreak(streaks.current)}
              </Text>
            </Text>
            <Text size="sm" c="dimmed">
              {t.progress.streak.best(streaks.best)} · {t.progress.streak.freeDays}
            </Text>
          </Stack>
        </Group>
        {atRisk && (
          <Text size="sm" fw={600} c="orange">
            {t.progress.streak.atRisk}
          </Text>
        )}
        <Divider />
        <Group justify="space-between" gap="xs">
          <Text fw={700}>{t.progress.streak.reviews(summary.reviews)}</Text>
          <Text size="sm" c="dimmed">
            {t.progress.streak.since(
              sameYear ? t.format.day(firstDay) : t.format.dayWithYear(firstDay),
            )}
          </Text>
        </Group>
      </Stack>
    </Paper>
  );
}
