import { Textarea } from '@mantine/core';
import type { Ref } from 'react';
import type { ItemFields } from '../../db/items';
import type { Block } from '../../db/types';
import { useMessages } from '../../i18n/context';

export const MAX_ITEM_TEXT_LENGTH = 50_000;

interface CardFieldsProps {
  block: Block;
  fields: ItemFields;
  onChange: (patch: Partial<ItemFields>) => void;
  firstFieldRef: Ref<HTMLTextAreaElement>;
  autoFocus: boolean;
}

export function CardFields({ block, fields, onChange, firstFieldRef, autoFocus }: CardFieldsProps) {
  const t = useMessages();
  return (
    <>
      <Textarea
        ref={firstFieldRef}
        label={t.format.languageName(block.frontLang)}
        value={fields.front}
        onChange={(event) => onChange({ front: event.currentTarget.value })}
        autosize
        minRows={1}
        maxLength={MAX_ITEM_TEXT_LENGTH}
        autoFocus={autoFocus}
        autoCapitalize="none"
      />
      <Textarea
        label={t.format.languageName(block.backLang)}
        description={t.itemEditor.card.answersHint}
        value={fields.back}
        onChange={(event) => onChange({ back: event.currentTarget.value })}
        autosize
        minRows={1}
        maxLength={MAX_ITEM_TEXT_LENGTH}
        autoCapitalize="none"
      />
    </>
  );
}
