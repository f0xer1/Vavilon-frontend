import { Group, Paper, Stack, Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import { type BlockInfo, weekLoad } from '../../lib/overview';

const MAX_BAR_HEIGHT = 48;

export function WeekLoadChart({ infos, today }: { infos: BlockInfo[]; today: Day }) {
  const t = useMessages();
  const days = weekLoad(infos, today);
  const busiest = Math.max(1, ...days.map((day) => day.count));
  return (
    <Paper withBorder p="sm">
      <Text size="sm" c="dimmed" mb="xs">
        {t.schedule.weekLoad}
      </Text>
      <Group gap={6} align="flex-end" wrap="nowrap" h={96}>
        {days.map(({ day, count }) => {
          const isToday = day === today;
          return (
            <Stack key={day} gap={4} align="center" justify="flex-end" style={{ flex: 1 }} h="100%">
              <Text size="xs" fw={600}>
                {count || ''}
              </Text>
              <div
                style={{
                  width: '100%',
                  height: (count / busiest) * MAX_BAR_HEIGHT,
                  minHeight: 3,
                  borderRadius: 4,
                  background:
                    count > 0
                      ? 'var(--mantine-primary-color-filled)'
                      : 'var(--mantine-color-default-border)',
                }}
              />
              <Text size="xs" c={isToday ? undefined : 'dimmed'} fw={isToday ? 700 : 400}>
                {isToday ? t.schedule.todayShort : t.format.weekday(day)}
              </Text>
            </Stack>
          );
        })}
      </Group>
    </Paper>
  );
}
