import { Button, Group, Modal, Stack, TextInput } from '@mantine/core';
import { useState } from 'react';
import { useMessages } from '../../i18n/context';
import { addDays, type Day, isDay } from '../../lib/day';

const QUICK_CHOICES = [
  { days: 1, key: 'tomorrow' },
  { days: 3, key: 'inThreeDays' },
  { days: 7, key: 'inAWeek' },
  { days: 14, key: 'inTwoWeeks' },
] as const;

interface DateDialogProps {
  opened: boolean;
  title: string;
  today: Day;
  initial: Day | null;
  onClose: () => void;
  onSave: (day: Day) => void;
  onClear?: () => void;
}

export function DateDialog({ opened, title, onClose, ...formProps }: DateDialogProps) {
  return (
    <Modal opened={opened} onClose={onClose} title={title} centered>
      <DateForm {...formProps} />
    </Modal>
  );
}

function DateForm({
  today,
  initial,
  onSave,
  onClear,
}: Omit<DateDialogProps, 'opened' | 'title' | 'onClose'>) {
  const t = useMessages();
  const [value, setValue] = useState<string>(initial ?? addDays(today, 1));
  const valid = isDay(value) && value >= today;

  return (
    <Stack>
      <Group gap="xs">
        {QUICK_CHOICES.map(({ days, key }) => {
          const day = addDays(today, days);
          return (
            <Button
              key={days}
              size="xs"
              variant={value === day ? 'filled' : 'light'}
              onClick={() => setValue(day)}
            >
              {t.dialogs.date[key]}
            </Button>
          );
        })}
      </Group>
      <TextInput
        type="date"
        label={t.dialogs.date.label}
        value={value}
        min={today}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
      <Group justify={onClear ? 'space-between' : 'flex-end'}>
        {onClear && (
          <Button variant="subtle" color="red" onClick={onClear}>
            {t.dialogs.date.clear}
          </Button>
        )}
        <Button disabled={!valid} onClick={() => valid && onSave(value)}>
          {t.common.actions.save}
        </Button>
      </Group>
    </Stack>
  );
}
