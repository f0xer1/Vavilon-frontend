import { Badge, Button, Group, Paper, Stack, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { useMeta } from '../../db/hooks';
import type { SyncStatus } from '../../db/meta';
import { syncNow } from '../../sync/autoSync';

const STATUS_BADGES: Record<SyncStatus, { label: string; color: string }> = {
  idle: { label: 'Синхронізовано', color: 'green' },
  syncing: { label: 'Синхронізація…', color: 'blue' },
  offline: { label: 'Офлайн', color: 'gray' },
  error: { label: 'Помилка', color: 'red' },
  unauthorized: { label: 'Потрібен вхід', color: 'orange' },
};

const dateTimeFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'short', timeStyle: 'short' });

export function SyncCard() {
  const auth = useMeta('auth').value;
  const syncState = useMeta('syncState').value;
  const badge = STATUS_BADGES[syncState?.status ?? 'idle'];
  const lastSync = syncState?.lastSyncAt
    ? `Остання синхронізація: ${dateTimeFormat.format(syncState.lastSyncAt)}`
    : 'Ще не синхронізовано';

  return (
    <Paper withBorder p="md">
      <Stack gap="xs">
        <Group justify="space-between">
          <Text fw={600}>{auth?.username}</Text>
          <Badge color={badge.color} variant="light">
            {badge.label}
          </Badge>
        </Group>
        <Text size="sm" c="dimmed">
          {lastSync}
        </Text>
        <Button
          variant="light"
          leftSection={<IconRefresh size={18} />}
          loading={syncState?.status === 'syncing'}
          onClick={() => void syncNow()}
        >
          Синхронізувати
        </Button>
      </Stack>
    </Paper>
  );
}
