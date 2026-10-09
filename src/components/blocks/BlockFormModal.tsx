import { Button, Modal, Select, Stack, TextInput } from '@mantine/core';
import { useState } from 'react';
import { type BlockFields, createBlock, updateBlock } from '../../db/blocks';
import { useCourses, useMeta } from '../../db/hooks';
import type { Block, Course } from '../../db/types';
import { useMessages } from '../../i18n/context';
import { DEFAULT_LANGUAGE_PAIR } from '../../lib/languages';
import { LanguageSelect } from './LanguageSelect';

const WITHOUT_COURSE = '';

interface BlockFormModalProps {
  opened: boolean;
  onClose: () => void;
  block?: Block;
  defaultCourseId?: string | null;
  onCreated?: (blockId: string) => void;
}

export function BlockFormModal({ opened, onClose, block, ...formProps }: BlockFormModalProps) {
  const t = useMessages();
  const courses = useCourses();
  const lastLanguagePair = useMeta('lastLanguagePair');
  const ready = courses !== undefined && !lastLanguagePair.loading;

  const initialFields: BlockFields = {
    title: block?.title ?? '',
    courseId: block?.courseId ?? formProps.defaultCourseId ?? null,
    frontLang:
      block?.frontLang ?? lastLanguagePair.value?.frontLang ?? DEFAULT_LANGUAGE_PAIR.frontLang,
    backLang: block?.backLang ?? lastLanguagePair.value?.backLang ?? DEFAULT_LANGUAGE_PAIR.backLang,
  };

  const save = async (fields: BlockFields) => {
    if (block) await updateBlock(block.id, fields);
    else formProps.onCreated?.(await createBlock(fields));
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={block ? t.common.kinds.block : t.blocks.form.newTitle}
      centered
    >
      {ready && (
        <BlockForm
          initialFields={initialFields}
          courses={courses}
          submitLabel={block ? t.common.actions.save : t.common.actions.create}
          onSubmit={save}
        />
      )}
    </Modal>
  );
}

interface BlockFormProps {
  initialFields: BlockFields;
  courses: Course[];
  submitLabel: string;
  onSubmit: (fields: BlockFields) => Promise<void>;
}

function BlockForm({ initialFields, courses, submitLabel, onSubmit }: BlockFormProps) {
  const t = useMessages();
  const [fields, setFields] = useState(initialFields);
  const update = (patch: Partial<BlockFields>) =>
    setFields((current) => ({ ...current, ...patch }));
  const courseOptions = [
    { value: WITHOUT_COURSE, label: t.blocks.form.noCourse },
    ...courses.map((course) => ({ value: course.id, label: course.title })),
  ];
  const valid = fields.title.trim() !== '';

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) void onSubmit(fields);
      }}
    >
      <Stack>
        <TextInput
          label={t.blocks.form.title}
          placeholder={t.blocks.form.titlePlaceholder}
          value={fields.title}
          onChange={(event) => update({ title: event.currentTarget.value })}
          data-autofocus
          maxLength={200}
        />
        <Select
          label={t.blocks.form.course}
          data={courseOptions}
          value={fields.courseId ?? WITHOUT_COURSE}
          onChange={(value) => update({ courseId: value || null })}
          allowDeselect={false}
        />
        <LanguageSelect
          label={t.blocks.form.frontLanguage}
          value={fields.frontLang}
          onChange={(frontLang) => update({ frontLang })}
        />
        <LanguageSelect
          label={t.blocks.form.backLanguage}
          value={fields.backLang}
          onChange={(backLang) => update({ backLang })}
        />
        <Button type="submit" disabled={!valid}>
          {submitLabel}
        </Button>
      </Stack>
    </form>
  );
}
