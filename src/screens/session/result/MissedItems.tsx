import { Box, Button, Stack, Text, Title } from '@mantine/core';
import { IconBell, IconCheck } from '@tabler/icons-react';
import { useState } from 'react';
import { ListGroup } from '../../../components/list/ListGroup';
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
      <Title order={4}>{t.session.result.mistakes(itemIds.length)}</Title>
      <ListGroup>
        {itemIds.map((id) => {
          const item = items.get(id);
          if (!item) return null;
          return (
            <Box key={id} py="sm" px="md">
              <Text fw={600}>{item.front}</Text>
              <Text size="sm" c="dimmed" lineClamp={2}>
                {plainPreview(item.back).slice(0, PREVIEW_LENGTH)}
              </Text>
            </Box>
          );
        })}
      </ListGroup>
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
