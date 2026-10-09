import { EmptyState, Group, Stack, Text } from '@mantine/core';
import { IconBell, IconCards, IconNotes } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { ListGroup } from '../../components/list/ListGroup';
import { ListRow } from '../../components/list/ListRow';
import type { Item } from '../../db/types';
import { useMessages } from '../../i18n/context';
import { plainPreview } from '../../lib/cloze';

export function BlockItemList({ blockId, items }: { blockId: string; items: Item[] }) {
  const navigate = useNavigate();
  const t = useMessages();
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<IconCards />}
        title={t.block.itemList.emptyTitle}
        description={t.block.itemList.emptyDescription}
      />
    );
  }
  return (
    <Stack gap="xs">
      <Text size="sm" c="dimmed">
        {t.common.counts.items(items.length)}
      </Text>
      <ListGroup>
        {items.map((item) => (
          <ListRow
            key={item.id}
            title={item.front}
            details={plainPreview(item.back)}
            aside={<ItemMarks item={item} />}
            onClick={() => navigate(`/library/blocks/${blockId}/items/${item.id}`)}
          />
        ))}
      </ListGroup>
    </Stack>
  );
}

function ItemMarks({ item }: { item: Item }) {
  if (item.kind !== 'note' && !item.remindOn) return null;
  return (
    <Group gap="xxs" wrap="nowrap">
      {item.remindOn && <IconBell size={16} color="var(--mantine-primary-color-filled)" />}
      {item.kind === 'note' && <IconNotes size={18} color="var(--mantine-color-dimmed)" />}
    </Group>
  );
}
