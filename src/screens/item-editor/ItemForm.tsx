import { Button, Card, SegmentedControl, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type KeyboardEvent, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { confirmProgressReset } from '../../components/dialogs/confirm';
import { useToday } from '../../db/hooks';
import { addItems, type ItemFields, updateItem } from '../../db/items';
import { isBlockScheduled } from '../../db/progress';
import type { Block, Item, ItemKind } from '../../db/types';
import { useMessages } from '../../i18n/context';
import { CardFields } from './CardFields';
import { ItemReminder } from './ItemReminder';
import { NoteFields } from './NoteFields';

interface ItemFormProps {
  block: Block;
  item?: Item;
  initialKind: ItemKind;
}

const isSubmitShortcut = (event: KeyboardEvent) =>
  event.key === 'Enter' && (event.metaKey || event.ctrlKey);

export function ItemForm({ block, item, initialKind }: ItemFormProps) {
  const t = useMessages();
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
  const today = useToday();
  const [fields, setFields] = useState<ItemFields>({
    kind: item?.kind ?? initialKind,
    front: item?.front ?? '',
    back: item?.back ?? '',
  });
  const [addedCount, setAddedCount] = useState(0);
  const firstFieldRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const backTo = `/library/blocks/${block.id}`;
  const valid = fields.front.trim() !== '' && fields.back.trim() !== '';
  const update = (patch: Partial<ItemFields>) => setFields((current) => ({ ...current, ...patch }));
  const kindOptions: { value: ItemKind; label: string }[] = [
    { value: 'card', label: t.common.kinds.card },
    { value: 'note', label: t.common.kinds.note },
  ];

  const changeKind = (kind: ItemKind) => {
    update({ kind });
    if (!item) setSearchParams({ kind }, { replace: true });
  };

  const addAnother = async () => {
    const needsConfirmation = await isBlockScheduled(block.id);
    if (needsConfirmation && !(await confirmProgressReset(t, block.title))) return;
    await addItems(block.id, [fields], today);
    setAddedCount((count) => count + 1);
    setFields({ kind: fields.kind, front: '', back: '' });
    notifications.show({ message: t.itemEditor.form.added[fields.kind] });
    firstFieldRef.current?.focus();
  };

  const save = async () => {
    if (!valid) return;
    if (!item) return addAnother();
    await updateItem(item.id, fields);
    navigate(backTo);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      onKeyDown={(event) => {
        if (!isSubmitShortcut(event)) return;
        event.preventDefault();
        void save();
      }}
    >
      <Stack>
        <Text size="sm" c="dimmed">
          {t.itemEditor.form.blockLine(block.title, addedCount)}
        </Text>
        <Card>
          <Stack>
            <SegmentedControl value={fields.kind} onChange={changeKind} data={kindOptions} />
            {fields.kind === 'card' ? (
              <CardFields
                block={block}
                fields={fields}
                onChange={update}
                firstFieldRef={firstFieldRef}
                autoFocus={!item}
              />
            ) : (
              <NoteFields
                fields={fields}
                onChange={update}
                firstFieldRef={firstFieldRef}
                autoFocus={!item}
              />
            )}
            {item && <ItemReminder item={item} />}
          </Stack>
        </Card>
        <Button type="submit" size="lg" disabled={!valid}>
          {item ? t.common.actions.save : t.common.actions.add}
        </Button>
        {!item && addedCount > 0 && (
          <Button variant="subtle" onClick={() => navigate(backTo)}>
            {t.common.actions.done}
          </Button>
        )}
      </Stack>
    </form>
  );
}
