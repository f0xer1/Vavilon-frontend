import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button, Group, Paper, Text } from '@mantine/core';

export function UpdateBanner() {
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
        <Text size="sm">New version available</Text>
        <Button size="xs" onClick={() => void updateServiceWorker(true)}>
          Update
        </Button>
      </Group>
    </Paper>
  );
}
