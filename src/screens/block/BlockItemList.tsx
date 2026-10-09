import { EmptyState, Group, Paper, Stack, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconBell, IconCards, IconNotes } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import type { Item } from '../../db/types';
import { plainPreview } from '../../lib/cloze';
import { pluralize } from '../../lib/plural';

export function BlockItemList({ blockId, items }: { blockId: string; items: Item[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<IconCards />}
        title="Block is empty"
        description="Add cards, notes or paste a ready-made word list."
      />
    );
  }
  return (
    <Stack gap={6}>
      <Text size="sm" c="dimmed">
        {pluralize(items.length, 'item')}
      </Text>
      {items.map((item) => (
        <ItemRow key={item.id} blockId={blockId} item={item} />
      ))}
    </Stack>
  );
}

function ItemRow({ blockId, item }: { blockId: string; item: Item }) {
  const navigate = useNavigate();
  return (
    <Paper withBorder>
      <UnstyledButton
        w="100%"
        p="sm"
        onClick={() => navigate(`/library/blocks/${blockId}/items/${item.id}`)}
      >
        <Group wrap="nowrap" gap="sm">
          {item.kind === 'note' && (
            <ThemeIcon variant="light" size="sm">
              <IconNotes size={14} />
            </ThemeIcon>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text fw={500} truncate>
              {item.front}
            </Text>
            <Text size="sm" c="dimmed" truncate>
              {plainPreview(item.back)}
            </Text>
          </div>
          {item.remindOn && <IconBell size={16} color="var(--mantine-primary-color-filled)" />}
        </Group>
      </UnstyledButton>
    </Paper>
  );
}
