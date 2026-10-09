import { Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { DayActivity } from '../../lib/stats';
import { ActivityHeatmap } from './ActivityHeatmap';
import classes from './Progress.module.css';

interface ActivityCardProps {
  activity: Map<Day, DayActivity>;
  setBack: number;
  onTimePct: number | null;
  firstDay: Day;
  today: Day;
}

function Fact({ value, label, alert }: { value: string; label: string; alert?: boolean }) {
  return (
    <Paper
      p="sm"
      radius="md"
      bg={alert ? 'var(--mantine-color-red-light)' : 'var(--mantine-color-default-hover)'}
    >
      <Text size="xl" fw={800} c={alert ? 'red' : undefined} lh={1.1}>
        {value}
      </Text>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
    </Paper>
  );
}

export function ActivityCard({ activity, setBack, onTimePct, firstDay, today }: ActivityCardProps) {
  const t = useMessages();
  const [selected, setSelected] = useState<Day | null>(null);
  const selectedActivity = selected ? activity.get(selected) : undefined;

  return (
    <Paper withBorder p="md">
      <Stack gap="sm">
        <Group justify="space-between" align="baseline">
          <Title order={5}>{t.progress.activity.title}</Title>
          <Text size="xs" c="dimmed">
            {t.progress.activity.hint}
          </Text>
        </Group>
        <ActivityHeatmap
          activity={activity}
          firstDay={firstDay}
          today={today}
          selected={selected}
          onSelect={setSelected}
        />
        <Group justify="space-between" gap="xs">
          <Text size="xs" c="dimmed">
            {selected ? (
              <>
                <Text span size="xs" fw={700} c="bright">
                  {t.format.weekday(selected)} {t.format.day(selected)}
                </Text>
                {' · '}
                {selectedActivity
                  ? t.progress.activity.blocks(selectedActivity.completed)
                  : t.progress.activity.noReviews}
                {selectedActivity && selectedActivity.setBack > 0 && (
                  <Text span size="xs" c="red" fw={600}>
                    {' · '}
                    {t.progress.activity.setBack(selectedActivity.setBack)}
                  </Text>
                )}
              </>
            ) : (
              t.progress.activity.tapHint
            )}
          </Text>
          <span className={classes.scale}>
            {t.progress.activity.less}
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={classes.cell} data-level={level} />
            ))}
            {t.progress.activity.more}
            <span className={classes.cell} data-set-back="true" style={{ marginLeft: 6 }} />
            {t.progress.activity.resetKey}
          </span>
        </Group>
        <SimpleGrid cols={2} spacing="xs">
          <Fact
            value={String(setBack)}
            label={t.progress.activity.setBackLabel(setBack)}
            alert={setBack > 0}
          />
          {onTimePct !== null && (
            <Fact value={`${onTimePct}%`} label={t.progress.activity.onTime} />
          )}
        </SimpleGrid>
      </Stack>
    </Paper>
  );
}
