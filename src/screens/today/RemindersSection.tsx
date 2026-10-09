import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { ListGroup } from '../../components/list/ListGroup';
import {
  courseRequest,
  remindersRequest,
  type StartRequest,
} from '../../components/session/startRequests';
import { setCourseReminder } from '../../db/courses';
import type { DueReminders } from '../../db/hooks';
import type { Course } from '../../db/types';
import { useMessages } from '../../i18n/context';
import type { BlockInfo } from '../../lib/overview';

interface RemindersSectionProps {
  reminders: DueReminders;
  infos: BlockInfo[];
  onStart: (request: StartRequest) => void;
}

export function RemindersSection({ reminders, infos, onStart }: RemindersSectionProps) {
  const t = useMessages();
  if (reminders.items.length === 0 && reminders.courses.length === 0) return null;
  return (
    <Stack gap="xs">
      <Title order={4}>{t.today.reminders.title}</Title>
      {reminders.items.length > 0 && (
        <Button
          variant="light"
          leftSection={<IconBell size={18} />}
          onClick={() => onStart(remindersRequest(t))}
        >
          {t.today.reminders.reviewItems(reminders.items.length)}
        </Button>
      )}
      {reminders.courses.length > 0 && (
        <ListGroup>
          {reminders.courses.map((course) => (
            <CourseReminder
              key={course.id}
              course={course}
              onRun={() => onStart(courseRequest(t, course, infos))}
            />
          ))}
        </ListGroup>
      )}
    </Stack>
  );
}

function CourseReminder({ course, onRun }: { course: Course; onRun: () => void }) {
  const t = useMessages();
  return (
    <Group justify="space-between" wrap="nowrap" py="sm" px="md">
      <Text fw={600} truncate>
        {course.title}
      </Text>
      <Group gap="xs" wrap="nowrap">
        <Button size="xs" variant="subtle" onClick={() => void setCourseReminder(course.id, null)}>
          {t.common.actions.done}
        </Button>
        <Button size="xs" onClick={onRun}>
          {t.common.actions.start}
        </Button>
      </Group>
    </Group>
  );
}
