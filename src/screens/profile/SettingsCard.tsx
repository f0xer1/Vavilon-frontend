import { Button, NumberInput, Paper, Stack, TextInput, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { useSettings } from '../../db/hooks';
import { saveSettings } from '../../db/settings';
import { formatIntervals, parseIntervals } from '../../lib/intervals';
import type { SrsSettings } from '../../lib/srs';

export function SettingsCard() {
  const settings = useSettings();
  return (
    <Paper withBorder p="md">
      <SettingsForm key={JSON.stringify(settings)} settings={settings} />
    </Paper>
  );
}

const toPercent = (ratio: number) => Math.round(ratio * 100);

function SettingsForm({ settings }: { settings: SrsSettings }) {
  const [intervalsText, setIntervalsText] = useState(formatIntervals(settings.intervals));
  const [multiplier, setMultiplier] = useState<number | string>(
    settings.multiplierAfterLastInterval,
  );
  const [gracePercent, setGracePercent] = useState<number | string>(toPercent(settings.graceRatio));
  const [dayStartHour, setDayStartHour] = useState<number | string>(settings.dayStartHour);
  const intervals = parseIntervals(intervalsText);

  const save = async () => {
    if (!intervals) return;
    await saveSettings({
      intervals,
      multiplierAfterLastInterval: Number(multiplier),
      graceRatio: Number(gracePercent) / 100,
      dayStartHour: Number(dayStartHour),
    });
    notifications.show({ message: 'Settings saved' });
  };

  return (
    <Stack>
      <Title order={5}>Reviews</Title>
      <TextInput
        label="Intervals between reviews, days"
        value={intervalsText}
        onChange={(event) => setIntervalsText(event.currentTarget.value)}
        error={intervals ? undefined : 'Whole numbers in ascending order, e.g. 1, 3, 7, 14'}
        inputMode="numeric"
      />
      <NumberInput
        label="After the last interval, multiply by"
        value={multiplier}
        onChange={setMultiplier}
        min={1}
        max={10}
        step={0.5}
        decimalScale={1}
      />
      <NumberInput
        label="Grace period, % of interval"
        description="If later than that, the block restarts from stage 1. 0 means strict."
        value={gracePercent}
        onChange={setGracePercent}
        min={0}
        max={100}
        step={5}
      />
      <NumberInput
        label="New day starts at (hour)"
        value={dayStartHour}
        onChange={setDayStartHour}
        min={0}
        max={12}
      />
      <Button onClick={() => void save()} disabled={!intervals}>
        Save
      </Button>
    </Stack>
  );
}
