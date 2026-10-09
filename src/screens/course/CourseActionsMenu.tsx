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
      title: 'Видалити курс?',
      message: 'Блоки курсу не видаляться — вони стануть «без курсу».',
      confirmLabel: 'Видалити',
      danger: true,
    });
    if (!confirmed) return;
    await deleteCourseKeepingBlocks(course.id);
    navigate('/library', { replace: true });
  };

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="subtle" size="lg" aria-label="Дії">
          <IconDots />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconPencil size={18} />} onClick={onRename}>
          Перейменувати
        </Menu.Item>
        <Menu.Item leftSection={<IconBell size={18} />} onClick={onRemind}>
          Нагадати
        </Menu.Item>
        <Menu.Item color="red" leftSection={<IconTrash size={18} />} onClick={() => void remove()}>
          Видалити
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
