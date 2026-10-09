import { Badge, Button, Group, Paper, Stack, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { useMeta } from '../../db/hooks';
import type { SyncStatus } from '../../db/meta';
import { useMessages } from '../../i18n/context';
import { syncNow } from '../../sync/autoSync';

const STATUS_COLORS: Record<SyncStatus, string> = {
  idle: 'green',
  syncing: 'blue',
  offline: 'gray',
  error: 'red',
  unauthorized: 'orange',
};

export function SyncCard() {
  const t = useMessages();
  const auth = useMeta('auth').value;
  const syncState = useMeta('syncState').value;
  const status = syncState?.status ?? 'idle';
  const lastSync = syncState?.lastSyncAt
    ? t.profile.sync.lastSync(t.format.dateTime(syncState.lastSyncAt))
    : t.profile.sync.neverSynced;

  return (
    <Paper withBorder p="md">
      <Stack gap="xs">
        <Group justify="space-between">
          <Text fw={600}>{auth?.username}</Text>
          <Badge color={STATUS_COLORS[status]} variant="light">
            {t.profile.sync.statuses[status]}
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
          {t.profile.sync.syncNow}
        </Button>
      </Stack>
    </Paper>
  );
}
