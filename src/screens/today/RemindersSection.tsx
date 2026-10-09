import { Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import {
  courseRequest,
  remindersRequest,
  type StartRequest,
} from '../../components/session/startRequests';
import { setCourseReminder } from '../../db/courses';
import type { DueReminders } from '../../db/hooks';
import type { Course } from '../../db/types';
import type { BlockInfo } from '../../lib/overview';

interface RemindersSectionProps {
  reminders: DueReminders;
  infos: BlockInfo[];
  onStart: (request: StartRequest) => void;
}

export function RemindersSection({ reminders, infos, onStart }: RemindersSectionProps) {
  if (reminders.items.length === 0 && reminders.courses.length === 0) return null;
  return (
    <Stack gap="xs">
      <Title order={4}>Нагадування</Title>
      {reminders.items.length > 0 && (
        <Button
          variant="light"
          leftSection={<IconBell size={18} />}
          onClick={() => onStart(remindersRequest())}
        >
          Повторити елементи ({reminders.items.length})
        </Button>
      )}
      {reminders.courses.map((course) => (
        <CourseReminder
          key={course.id}
          course={course}
          onRun={() => onStart(courseRequest(course, infos))}
        />
      ))}
    </Stack>
  );
}

function CourseReminder({ course, onRun }: { course: Course; onRun: () => void }) {
  return (
    <Paper withBorder p="sm">
      <Group justify="space-between" wrap="nowrap">
        <Text fw={600} truncate>
          {course.title}
        </Text>
        <Group gap="xs" wrap="nowrap">
          <Button
            size="xs"
            variant="subtle"
            onClick={() => void setCourseReminder(course.id, null)}
          >
            Готово
          </Button>
          <Button size="xs" onClick={onRun}>
            Запустити
          </Button>
        </Group>
      </Group>
    </Paper>
  );
}
