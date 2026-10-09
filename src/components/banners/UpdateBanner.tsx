import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button, Group, Paper, Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';

export function UpdateBanner() {
  const t = useMessages();
  const {
    needRefresh: [updateAvailable],
    updateServiceWorker,
  } = useRegisterSW();
  if (!updateAvailable) return null;
  return (
    <Paper
      withBorder
      shadow="md"
      p="sm"
      pos="fixed"
      left={12}
      right={12}
      bottom="calc(68px + env(safe-area-inset-bottom))"
      style={{ zIndex: 200 }}
    >
      <Group justify="space-between" wrap="nowrap">
        <Text size="sm">{t.app.updateBanner.message}</Text>
        <Button size="xs" onClick={() => void updateServiceWorker(true)}>
          {t.app.updateBanner.update}
        </Button>
      </Group>
    </Paper>
  );
}
