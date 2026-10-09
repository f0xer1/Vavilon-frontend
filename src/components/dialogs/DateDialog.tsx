import { Button, Group, Modal, Stack, TextInput } from '@mantine/core';
import { useState } from 'react';
import { addDays, type Day, isDay } from '../../lib/day';

const QUICK_CHOICES = [
  { days: 1, label: 'Завтра' },
  { days: 3, label: 'Через 3 дні' },
  { days: 7, label: 'Через тиждень' },
  { days: 14, label: 'Через 2 тижні' },
];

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
  const [value, setValue] = useState<string>(initial ?? addDays(today, 1));
  const valid = isDay(value) && value >= today;

  return (
    <Stack>
      <Group gap="xs">
        {QUICK_CHOICES.map(({ days, label }) => {
          const day = addDays(today, days);
          return (
            <Button
              key={days}
              size="xs"
              variant={value === day ? 'filled' : 'light'}
              onClick={() => setValue(day)}
            >
              {label}
            </Button>
          );
        })}
      </Group>
      <TextInput
        type="date"
        label="Дата"
        value={value}
        min={today}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
      <Group justify={onClear ? 'space-between' : 'flex-end'}>
        {onClear && (
          <Button variant="subtle" color="red" onClick={onClear}>
            Прибрати
          </Button>
        )}
        <Button disabled={!valid} onClick={() => valid && onSave(value)}>
          Зберегти
        </Button>
      </Group>
    </Stack>
  );
}
