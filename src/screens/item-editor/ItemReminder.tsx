import { Badge, Button, CloseButton, Group } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { useState } from 'react';
import { DateDialog } from '../../components/dialogs/DateDialog';
import { useToday } from '../../db/hooks';
import { setItemsReminder } from '../../db/items';
import type { Item } from '../../db/types';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';

export function ItemReminder({ item }: { item: Item }) {
  const t = useMessages();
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
              aria-label={t.common.actions.removeReminder}
              onClick={() => setReminder(null)}
            />
          }
        >
          {t.itemEditor.reminder.badge(t.format.relativeDay(item.remindOn, today))}
        </Badge>
      ) : (
        <Button
          variant="subtle"
          size="xs"
          leftSection={<IconBell size={14} />}
          onClick={() => setChoosingDate(true)}
        >
          {t.common.actions.remindMe}
        </Button>
      )}
      <DateDialog
        opened={choosingDate}
        onClose={() => setChoosingDate(false)}
        title={t.itemEditor.reminder.dialogTitle}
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
