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
  const { block } = info;
  const scheduled = info.progress.stage > 0;

  const reset = async () => {
    const confirmed = await confirm({
      title: 'Reset progress?',
      message: 'The block becomes new and has to be learned again.',
      confirmLabel: 'Reset',
      danger: true,
    });
    if (confirmed) await resetBlock(block.id, today);
  };

  const remove = async () => {
    const confirmed = await confirm({
      title: 'Delete block?',
      message: `“${block.title}” and all its items will be deleted.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;
    await deleteBlockWithContent(block.id);
    navigate(backTo, { replace: true });
  };

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="subtle" size="lg" aria-label="Actions">
          <IconDots />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconPencil size={18} />} onClick={onEdit}>
          Edit
        </Menu.Item>
        {scheduled && (
          <Menu.Item leftSection={<IconCalendarEvent size={18} />} onClick={onReschedule}>
            Reschedule
          </Menu.Item>
        )}
        {scheduled && (
          <Menu.Item leftSection={<IconRefresh size={18} />} onClick={() => void reset()}>
            Reset progress
          </Menu.Item>
        )}
        <Menu.Item color="red" leftSection={<IconTrash size={18} />} onClick={() => void remove()}>
          Delete
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
