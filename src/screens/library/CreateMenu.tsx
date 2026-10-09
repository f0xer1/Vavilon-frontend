import { ActionIcon, Menu } from '@mantine/core';
import { IconFolderPlus, IconPlus, IconSquarePlus } from '@tabler/icons-react';

interface CreateMenuProps {
  onCreateCourse: () => void;
  onCreateBlock: () => void;
}

export function CreateMenu({ onCreateCourse, onCreateBlock }: CreateMenuProps) {
  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="filled" size="lg" radius="xl" aria-label="Create">
          <IconPlus />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconFolderPlus size={18} />} onClick={onCreateCourse}>
          Course
        </Menu.Item>
        <Menu.Item leftSection={<IconSquarePlus size={18} />} onClick={onCreateBlock}>
          Block
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
