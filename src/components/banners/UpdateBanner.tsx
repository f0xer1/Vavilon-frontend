import { useRegisterSW } from 'virtual:pwa-register/react';
import { Affix, Button, Group, Paper, Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';

const ABOVE_TAB_BAR = {
  left: 'sm',
  right: 'sm',
  bottom: 'calc(var(--tab-bar-height) + var(--mantine-spacing-sm) + env(safe-area-inset-bottom))',
};

export function UpdateBanner() {
  const t = useMessages();
  const {
    needRefresh: [updateAvailable],
    updateServiceWorker,
  } = useRegisterSW();
  if (!updateAvailable) return null;
  return (
    <Affix position={ABOVE_TAB_BAR}>
      <Paper withBorder shadow="md" p="sm">
        <Group justify="space-between" wrap="nowrap">
          <Text size="sm">{t.app.updateBanner.message}</Text>
          <Button size="xs" onClick={() => void updateServiceWorker(true)}>
            {t.app.updateBanner.update}
          </Button>
        </Group>
      </Paper>
    </Affix>
  );
}
