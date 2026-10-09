import { ActionIcon, Stack, Text } from '@mantine/core';
import { IconCalendarEvent } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';
import type { BlockInfo } from '../../lib/overview';

export function RescheduleButton({ info, onClick }: { info: BlockInfo; onClick: () => void }) {
  const t = useMessages();
  if (info.progress.stage === 0) return null;
  return (
    <Stack gap={0} align="center">
      <ActionIcon
        variant="subtle"
        size="lg"
        aria-label={t.common.actions.reschedule}
        onClick={onClick}
      >
        <IconCalendarEvent size={20} />
      </ActionIcon>
      {info.progress.dueOn && (
        <Text size="xs" c="dimmed">
          {t.format.day(info.progress.dueOn)}
        </Text>
      )}
    </Stack>
  );
}
