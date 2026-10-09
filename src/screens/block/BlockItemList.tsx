import {
  Box,
  EmptyState,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { IconBell, IconCards, IconNotes } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import type { Item } from '../../db/types';
import { useMessages } from '../../i18n/context';
import { plainPreview } from '../../lib/cloze';

export function BlockItemList({ blockId, items }: { blockId: string; items: Item[] }) {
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
    <Stack gap="xxs">
      <Text size="sm" c="dimmed">
        {t.common.counts.items(items.length)}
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
          <Box flex={1} miw={0}>
            <Text fw={600} truncate>
              {item.front}
            </Text>
            <Text size="sm" c="dimmed" truncate>
              {plainPreview(item.back)}
            </Text>
          </Box>
          {item.remindOn && <IconBell size={16} color="var(--mantine-primary-color-filled)" />}
        </Group>
      </UnstyledButton>
    </Paper>
  );
}
