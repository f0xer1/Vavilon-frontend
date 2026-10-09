import { ActionIcon } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { confirm } from '../../components/dialogs/confirm';
import { deleteItem } from '../../db/items';
import type { Item } from '../../db/types';

export function DeleteItemButton({ item, backTo }: { item: Item; backTo: string }) {
  const navigate = useNavigate();
  const remove = async () => {
    const confirmed = await confirm({
      title: 'Видалити?',
      message: 'Елемент буде видалено з блоку. Прогрес блоку не зміниться.',
      confirmLabel: 'Видалити',
      danger: true,
    });
    if (!confirmed) return;
    await deleteItem(item.id);
    navigate(backTo, { replace: true });
  };
  return (
    <ActionIcon
      variant="subtle"
      color="red"
      size="lg"
      aria-label="Видалити"
      onClick={() => void remove()}
    >
      <IconTrash />
    </ActionIcon>
  );
}
