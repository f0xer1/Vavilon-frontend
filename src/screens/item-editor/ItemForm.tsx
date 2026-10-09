import { Button, SegmentedControl, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type KeyboardEvent, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { confirmProgressReset } from '../../components/dialogs/confirm';
import { useToday } from '../../db/hooks';
import { addItems, type ItemFields, updateItem } from '../../db/items';
import { isBlockScheduled } from '../../db/progress';
import type { Block, Item, ItemKind } from '../../db/types';
import { CardFields } from './CardFields';
import { ItemReminder } from './ItemReminder';
import { NoteFields } from './NoteFields';

const KIND_OPTIONS: { value: ItemKind; label: string }[] = [
  { value: 'card', label: 'Card' },
  { value: 'note', label: 'Note' },
];

interface ItemFormProps {
  block: Block;
  item?: Item;
  initialKind: ItemKind;
}

const isSubmitShortcut = (event: KeyboardEvent) =>
  event.key === 'Enter' && (event.metaKey || event.ctrlKey);

export function ItemForm({ block, item, initialKind }: ItemFormProps) {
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

  const changeKind = (kind: ItemKind) => {
    update({ kind });
    if (!item) setSearchParams({ kind }, { replace: true });
  };

  const addAnother = async () => {
    const needsConfirmation = await isBlockScheduled(block.id);
    if (needsConfirmation && !(await confirmProgressReset(block.title))) return;
    await addItems(block.id, [fields], today);
    setAddedCount((count) => count + 1);
    setFields({ kind: fields.kind, front: '', back: '' });
    notifications.show({ message: fields.kind === 'card' ? 'Card added' : 'Note added' });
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
          Block “{block.title}”{addedCount > 0 ? ` · ${addedCount} added` : ''}
        </Text>
        <SegmentedControl value={fields.kind} onChange={changeKind} data={KIND_OPTIONS} />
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
        <Button type="submit" size="lg" disabled={!valid}>
          {item ? 'Save' : 'Add'}
        </Button>
        {!item && addedCount > 0 && (
          <Button variant="subtle" onClick={() => navigate(backTo)}>
            Done
          </Button>
        )}
      </Stack>
    </form>
  );
}
