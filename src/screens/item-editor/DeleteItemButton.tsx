import { ActionIcon } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { confirm } from '../../components/dialogs/confirm';
import { deleteItem } from '../../db/items';
import type { Item } from '../../db/types';
import { useMessages } from '../../i18n/context';

export function DeleteItemButton({ item, backTo }: { item: Item; backTo: string }) {
  const t = useMessages();
  const navigate = useNavigate();
  const remove = async () => {
    const confirmed = await confirm({
      title: t.itemEditor.delete.title,
      message: t.itemEditor.delete.message,
      confirmLabel: t.common.actions.delete,
      cancelLabel: t.common.actions.cancel,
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
      aria-label={t.common.actions.delete}
      onClick={() => void remove()}
    >
      <IconTrash />
    </ActionIcon>
  );
}
