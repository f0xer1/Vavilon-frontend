import { Badge, Button, CloseButton, Group } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { useState } from 'react';
import { DateDialog } from '../../components/dialogs/DateDialog';
import { useToday } from '../../db/hooks';
import { setItemsReminder } from '../../db/items';
import type { Item } from '../../db/types';
import { type Day, relativeDay } from '../../lib/day';

export function ItemReminder({ item }: { item: Item }) {
  const today = useToday();
  const [choosingDate, setChoosingDate] = useState(false);
  const setReminder = (remindOn: Day | null) => void setItemsReminder([item.id], remindOn);

  return (
    <Group gap="xs">
      {item.remindOn ? (
        <Badge
          size="lg"
          variant="light"
          leftSection={<IconBell size={14} />}
          rightSection={
            <CloseButton
              size="xs"
              aria-label="Прибрати нагадування"
              onClick={() => setReminder(null)}
            />
          }
        >
          Нагадування: {relativeDay(item.remindOn, today)}
        </Badge>
      ) : (
        <Button
          variant="subtle"
          size="xs"
          leftSection={<IconBell size={14} />}
          onClick={() => setChoosingDate(true)}
        >
          Нагадати
        </Button>
      )}
      <DateDialog
        opened={choosingDate}
        onClose={() => setChoosingDate(false)}
        title="Нагадати про елемент"
        today={today}
        initial={item.remindOn}
        onSave={(day) => {
          setReminder(day);
          setChoosingDate(false);
        }}
      />
    </Group>
  );
}
