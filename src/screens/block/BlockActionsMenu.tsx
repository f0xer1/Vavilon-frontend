import { ActionIcon, Menu } from '@mantine/core';
import {
  IconCalendarEvent,
  IconDots,
  IconPencil,
  IconRefresh,
  IconTrash,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { confirm } from '../../components/dialogs/confirm';
import { deleteBlockWithContent } from '../../db/blocks';
import { resetBlock } from '../../db/progress';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';

interface BlockActionsMenuProps {
  info: BlockInfo;
  today: Day;
  backTo: string;
  onEdit: () => void;
  onReschedule: () => void;
}

export function BlockActionsMenu({
  info,
  today,
  backTo,
  onEdit,
  onReschedule,
}: BlockActionsMenuProps) {
  const navigate = useNavigate();
  const t = useMessages();
  const { block } = info;
  const scheduled = info.progress.stage > 0;

  const reset = async () => {
    const confirmed = await confirm({
      title: t.block.actionsMenu.resetTitle,
      message: t.block.actionsMenu.resetMessage,
      confirmLabel: t.block.actionsMenu.resetConfirm,
      cancelLabel: t.common.actions.cancel,
      danger: true,
    });
    if (confirmed) await resetBlock(block.id, today);
  };

  const remove = async () => {
    const confirmed = await confirm({
      title: t.block.actionsMenu.deleteTitle,
      message: t.block.actionsMenu.deleteMessage(block.title),
      confirmLabel: t.common.actions.delete,
      cancelLabel: t.common.actions.cancel,
      danger: true,
    });
    if (!confirmed) return;
    await deleteBlockWithContent(block.id);
    navigate(backTo, { replace: true });
  };

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="subtle" size="lg" aria-label={t.block.actionsMenu.label}>
          <IconDots />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconPencil size={18} />} onClick={onEdit}>
          {t.common.actions.edit}
        </Menu.Item>
        {scheduled && (
          <Menu.Item leftSection={<IconCalendarEvent size={18} />} onClick={onReschedule}>
            {t.block.actionsMenu.reschedule}
          </Menu.Item>
        )}
        {scheduled && (
          <Menu.Item leftSection={<IconRefresh size={18} />} onClick={() => void reset()}>
            {t.block.actionsMenu.resetProgress}
          </Menu.Item>
        )}
        <Menu.Item color="red" leftSection={<IconTrash size={18} />} onClick={() => void remove()}>
          {t.common.actions.delete}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
