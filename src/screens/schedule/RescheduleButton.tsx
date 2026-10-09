import { ActionIcon } from '@mantine/core';
import { IconCalendarEvent } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';
import type { BlockInfo } from '../../lib/overview';

export function RescheduleButton({ info, onClick }: { info: BlockInfo; onClick: () => void }) {
  const t = useMessages();
  if (info.progress.stage === 0) return null;
  return (
    <ActionIcon
      variant="subtle"
      color="gray"
      c="dimmed"
      size="lg"
      aria-label={t.common.actions.reschedule}
      onClick={onClick}
    >
      <IconCalendarEvent size={20} />
    </ActionIcon>
  );
}
