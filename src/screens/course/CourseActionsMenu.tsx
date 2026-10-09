import { ActionIcon, Menu } from '@mantine/core';
import { IconBell, IconDots, IconPencil, IconTrash } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { confirm } from '../../components/dialogs/confirm';
import { deleteCourseKeepingBlocks } from '../../db/courses';
import type { Course } from '../../db/types';

interface CourseActionsMenuProps {
  course: Course;
  onRename: () => void;
  onRemind: () => void;
}

export function CourseActionsMenu({ course, onRename, onRemind }: CourseActionsMenuProps) {
  const navigate = useNavigate();

  const remove = async () => {
    const confirmed = await confirm({
      title: 'Delete course?',
      message: 'Its blocks won’t be deleted — they’ll just have no course.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;
    await deleteCourseKeepingBlocks(course.id);
    navigate('/library', { replace: true });
  };

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="subtle" size="lg" aria-label="Actions">
          <IconDots />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconPencil size={18} />} onClick={onRename}>
          Rename
        </Menu.Item>
        <Menu.Item leftSection={<IconBell size={18} />} onClick={onRemind}>
          Remind me
        </Menu.Item>
        <Menu.Item color="red" leftSection={<IconTrash size={18} />} onClick={() => void remove()}>
          Delete
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
