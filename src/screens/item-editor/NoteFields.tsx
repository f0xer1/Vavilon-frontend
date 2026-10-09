import { Button, Group, Paper, SegmentedControl, Textarea, TextInput } from '@mantine/core';
import { IconBold, IconEyeOff } from '@tabler/icons-react';
import { type Ref, useRef, useState } from 'react';
import { NoteContent } from '../../components/notes/NoteContent';
import type { ItemFields } from '../../db/items';
import { wrapSelection } from '../../lib/textEditing';
import { MAX_ITEM_TEXT_LENGTH } from './CardFields';

const MAX_TITLE_LENGTH = 500;

type View = 'text' | 'preview';

const VIEW_OPTIONS: { value: View; label: string }[] = [
  { value: 'text', label: 'Текст' },
  { value: 'preview', label: 'Вигляд' },
];

interface NoteFieldsProps {
  fields: ItemFields;
  onChange: (patch: Partial<ItemFields>) => void;
  firstFieldRef: Ref<HTMLInputElement>;
  autoFocus: boolean;
}

export function NoteFields({ fields, onChange, firstFieldRef, autoFocus }: NoteFieldsProps) {
  const [view, setView] = useState<View>('text');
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
        label="Заголовок"
        placeholder="Наприклад: Відмінювання «być»"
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
            Жирний
          </Button>
          <Button
            size="xs"
            variant="default"
            leftSection={<IconEyeOff size={14} />}
            onClick={() => wrapSelectedText('{{', '}}')}
            disabled={view === 'preview'}
          >
            Сховати
          </Button>
        </Group>
        <SegmentedControl
          size="xs"
          fullWidth={false}
          value={view}
          onChange={setView}
          data={VIEW_OPTIONS}
        />
      </Group>
      {view === 'preview' ? (
        <Paper withBorder p="md" mih={160}>
          <NoteContent text={fields.back || '_Порожньо_'} />
        </Paper>
      ) : (
        <Textarea
          ref={bodyRef}
          description="Виділи слово й натисни «Сховати» — під час повторення воно буде прихованим."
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
