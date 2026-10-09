import { ActionIcon, Menu } from '@mantine/core';
import { IconFolderPlus, IconPlus, IconSquarePlus } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';

interface CreateMenuProps {
  onCreateCourse: () => void;
  onCreateBlock: () => void;
}

export function CreateMenu({ onCreateCourse, onCreateBlock }: CreateMenuProps) {
  const t = useMessages();
  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <ActionIcon variant="filled" size="lg" radius="xl" aria-label={t.common.actions.create}>
          <IconPlus />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconFolderPlus size={18} />} onClick={onCreateCourse}>
          {t.common.kinds.course}
        </Menu.Item>
        <Menu.Item leftSection={<IconSquarePlus size={18} />} onClick={onCreateBlock}>
          {t.common.kinds.block}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
