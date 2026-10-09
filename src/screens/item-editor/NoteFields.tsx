import { Button, Group, Paper, SegmentedControl, Textarea, TextInput } from '@mantine/core';
import { IconBold, IconEyeOff } from '@tabler/icons-react';
import { type Ref, useRef, useState } from 'react';
import { NoteContent } from '../../components/notes/NoteContent';
import type { ItemFields } from '../../db/items';
import { useMessages } from '../../i18n/context';
import { wrapSelection } from '../../lib/textEditing';
import { MAX_ITEM_TEXT_LENGTH } from './CardFields';

const MAX_TITLE_LENGTH = 500;

type View = 'text' | 'preview';

interface NoteFieldsProps {
  fields: ItemFields;
  onChange: (patch: Partial<ItemFields>) => void;
  firstFieldRef: Ref<HTMLInputElement>;
  autoFocus: boolean;
}

export function NoteFields({ fields, onChange, firstFieldRef, autoFocus }: NoteFieldsProps) {
  const t = useMessages();
  const [view, setView] = useState<View>('text');
  const viewOptions: { value: View; label: string }[] = [
    { value: 'text', label: t.itemEditor.note.text },
    { value: 'preview', label: t.itemEditor.note.preview },
  ];
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const wrapSelectedText = (before: string, after: string) => {
    const textarea = bodyRef.current;
    if (!textarea) return;
    const wrapped = wrapSelection(
      fields.back,
      textarea.selectionStart,
      textarea.selectionEnd,
      before,
      after,
    );
    onChange({ back: wrapped.text });
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(wrapped.selectionStart, wrapped.selectionEnd);
    });
  };

  return (
    <>
      <TextInput
        ref={firstFieldRef}
        label={t.itemEditor.note.title}
        placeholder={t.itemEditor.note.titlePlaceholder}
        value={fields.front}
        onChange={(event) => onChange({ front: event.currentTarget.value })}
        maxLength={MAX_TITLE_LENGTH}
        autoFocus={autoFocus}
      />
      <Group justify="space-between">
        <Group gap="xs">
          <Button
            size="xs"
            variant="default"
            leftSection={<IconBold size={14} />}
            onClick={() => wrapSelectedText('**', '**')}
            disabled={view === 'preview'}
          >
            {t.itemEditor.note.bold}
          </Button>
          <Button
            size="xs"
            variant="default"
            leftSection={<IconEyeOff size={14} />}
            onClick={() => wrapSelectedText('{{', '}}')}
            disabled={view === 'preview'}
          >
            {t.itemEditor.note.hide}
          </Button>
        </Group>
        <SegmentedControl
          size="xs"
          fullWidth={false}
          value={view}
          onChange={setView}
          data={viewOptions}
        />
      </Group>
      {view === 'preview' ? (
        <Paper withBorder p="md" mih={160}>
          <NoteContent text={fields.back || t.itemEditor.note.emptyPreview} />
        </Paper>
      ) : (
        <Textarea
          ref={bodyRef}
          description={t.itemEditor.note.bodyHint}
          value={fields.back}
          onChange={(event) => onChange({ back: event.currentTarget.value })}
          autosize
          minRows={6}
          maxLength={MAX_ITEM_TEXT_LENGTH}
        />
      )}
    </>
  );
}
