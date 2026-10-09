import { Textarea } from '@mantine/core';
import type { Ref } from 'react';
import type { ItemFields } from '../../db/items';
import type { Block } from '../../db/types';
import { languageName } from '../../lib/languages';

export const MAX_ITEM_TEXT_LENGTH = 50_000;

interface CardFieldsProps {
  block: Block;
  fields: ItemFields;
  onChange: (patch: Partial<ItemFields>) => void;
  firstFieldRef: Ref<HTMLTextAreaElement>;
  autoFocus: boolean;
}

export function CardFields({ block, fields, onChange, firstFieldRef, autoFocus }: CardFieldsProps) {
  return (
    <>
      <Textarea
        ref={firstFieldRef}
        label={languageName(block.frontLang)}
        value={fields.front}
        onChange={(event) => onChange({ front: event.currentTarget.value })}
        autosize
        minRows={1}
        maxLength={MAX_ITEM_TEXT_LENGTH}
        autoFocus={autoFocus}
        autoCapitalize="none"
      />
      <Textarea
        label={languageName(block.backLang)}
        description="Several answers — separate with a comma, “;” or “/”"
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
