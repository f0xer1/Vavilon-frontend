import { Badge, Button, Group, Paper, Stack, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { useMeta } from '../../db/hooks';
import type { SyncStatus } from '../../db/meta';
import { UI_LOCALE } from '../../lib/locale';
import { syncNow } from '../../sync/autoSync';

const STATUS_BADGES: Record<SyncStatus, { label: string; color: string }> = {
  idle: { label: 'Synced', color: 'green' },
  syncing: { label: 'Syncing…', color: 'blue' },
  offline: { label: 'Offline', color: 'gray' },
  error: { label: 'Error', color: 'red' },
  unauthorized: { label: 'Sign-in needed', color: 'orange' },
};

const dateTimeFormat = new Intl.DateTimeFormat(UI_LOCALE, {
  dateStyle: 'short',
  timeStyle: 'short',
});

export function SyncCard() {
  const auth = useMeta('auth').value;
  const syncState = useMeta('syncState').value;
  const badge = STATUS_BADGES[syncState?.status ?? 'idle'];
  const lastSync = syncState?.lastSyncAt
    ? `Last sync: ${dateTimeFormat.format(syncState.lastSyncAt)}`
    : 'Not synced yet';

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
          Sync now
        </Button>
      </Stack>
    </Paper>
  );
}
