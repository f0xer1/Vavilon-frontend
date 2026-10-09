import { ActionIcon, Menu } from '@mantine/core';
import { IconBell, IconDots, IconPencil, IconTrash } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { confirm } from '../../components/dialogs/confirm';
import { deleteCourseKeepingBlocks } from '../../db/courses';
import type { Course } from '../../db/types';
import { useMessages } from '../../i18n/context';

interface CourseActionsMenuProps {
  course: Course;
  onRename: () => void;
  onRemind: () => void;
}

export function CourseActionsMenu({ course, onRename, onRemind }: CourseActionsMenuProps) {
  const navigate = useNavigate();
  const t = useMessages();

  const remove = async () => {
    const confirmed = await confirm({
      title: t.course.actionsMenu.deleteTitle,
      message: t.course.actionsMenu.deleteMessage,
      confirmLabel: t.common.actions.delete,
      cancelLabel: t.common.actions.cancel,
      danger: true,
    });
    if (!confirmed) return;
    await deleteCourseKeepingBlocks(course.id);
    navigate('/library', { replace: true });
  };

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="subtle" size="lg" aria-label={t.course.actionsMenu.label}>
          <IconDots />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconPencil size={18} />} onClick={onRename}>
          {t.course.actionsMenu.rename}
        </Menu.Item>
        <Menu.Item leftSection={<IconBell size={18} />} onClick={onRemind}>
          {t.common.actions.remindMe}
        </Menu.Item>
        <Menu.Item color="red" leftSection={<IconTrash size={18} />} onClick={() => void remove()}>
          {t.common.actions.delete}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
