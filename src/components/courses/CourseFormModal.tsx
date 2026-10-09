import { Button, Modal, Stack, TextInput } from '@mantine/core';
import { useState } from 'react';
import { createCourse, renameCourse } from '../../db/courses';
import type { Course } from '../../db/types';
import { useMessages } from '../../i18n/context';

interface CourseFormModalProps {
  opened: boolean;
  onClose: () => void;
  course?: Course;
  onCreated?: (courseId: string) => void;
}

export function CourseFormModal({ opened, onClose, course, onCreated }: CourseFormModalProps) {
  const t = useMessages();
  const save = async (title: string) => {
    if (course) await renameCourse(course.id, title);
    else onCreated?.(await createCourse(title));
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={course ? t.common.kinds.course : t.courses.form.newTitle}
      centered
    >
      <CourseForm
        initialTitle={course?.title ?? ''}
        submitLabel={course ? t.common.actions.save : t.common.actions.create}
        onSubmit={save}
      />
    </Modal>
  );
}

interface CourseFormProps {
  initialTitle: string;
  submitLabel: string;
  onSubmit: (title: string) => Promise<void>;
}

function CourseForm({ initialTitle, submitLabel, onSubmit }: CourseFormProps) {
  const t = useMessages();
  const [title, setTitle] = useState(initialTitle);
  const valid = title.trim() !== '';
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) void onSubmit(title);
      }}
    >
      <Stack>
        <TextInput
          label={t.courses.form.title}
          placeholder={t.courses.form.titlePlaceholder}
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          data-autofocus
          maxLength={200}
        />
        <Button type="submit" disabled={!valid}>
          {submitLabel}
        </Button>
      </Stack>
    </form>
  );
}
