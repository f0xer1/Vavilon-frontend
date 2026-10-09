import { Button, Modal, Stack, TextInput } from '@mantine/core';
import { useState } from 'react';
import { createCourse, renameCourse } from '../../db/courses';
import type { Course } from '../../db/types';

interface CourseFormModalProps {
  opened: boolean;
  onClose: () => void;
  course?: Course;
  onCreated?: (courseId: string) => void;
}

export function CourseFormModal({ opened, onClose, course, onCreated }: CourseFormModalProps) {
  const save = async (title: string) => {
    if (course) await renameCourse(course.id, title);
    else onCreated?.(await createCourse(title));
    onClose();
  };

  return (
    <Modal opened={opened} onClose={onClose} title={course ? 'Курс' : 'Новий курс'} centered>
      <CourseForm
        initialTitle={course?.title ?? ''}
        submitLabel={course ? 'Зберегти' : 'Створити'}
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
          label="Назва"
          placeholder="Польська A1"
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
