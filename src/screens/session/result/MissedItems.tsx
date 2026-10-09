import { Button, Stack, Text } from '@mantine/core';
import { IconBell, IconCheck } from '@tabler/icons-react';
import { useState } from 'react';
import { remindMissedTomorrow } from '../../../db/sessions';
import type { Item } from '../../../db/types';
import { useMessages } from '../../../i18n/context';
import { plainPreview } from '../../../lib/cloze';
import type { Day } from '../../../lib/day';

const PREVIEW_LENGTH = 120;

interface MissedItemsProps {
  itemIds: string[];
  items: Map<string, Item>;
  today: Day;
}

export function MissedItems({ itemIds, items, today }: MissedItemsProps) {
  const t = useMessages();
  const [reminded, setReminded] = useState(false);
  if (itemIds.length === 0) return null;

  const remind = async () => {
    await remindMissedTomorrow(itemIds, today);
    setReminded(true);
  };

  return (
    <Stack gap="xs">
      <Text fw={600}>{t.session.result.mistakes(itemIds.length)}</Text>
      {itemIds.map((id) => {
        const item = items.get(id);
        if (!item) return null;
        return (
          <Text key={id} size="sm">
            <b>{item.front}</b> — {plainPreview(item.back).slice(0, PREVIEW_LENGTH)}
          </Text>
        );
      })}
      <Button
        variant="light"
        leftSection={reminded ? <IconCheck size={18} /> : <IconBell size={18} />}
        disabled={reminded}
        onClick={() => void remind()}
      >
        {reminded ? t.session.result.reminderSet : t.session.result.remindTomorrow}
      </Button>
    </Stack>
  );
}
