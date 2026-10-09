import { Badge, CloseButton, Group } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { setCourseReminder } from '../../db/courses';
import type { Course } from '../../db/types';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';

export function CourseReminderBadge({ course, today }: { course: Course; today: Day }) {
  const t = useMessages();
  if (!course.remindOn) return null;
  return (
    <Group gap="xxs">
      <Badge
        size="lg"
        variant="light"
        leftSection={<IconBell size={14} />}
        rightSection={
          <CloseButton
            size="xs"
            aria-label={t.common.actions.removeReminder}
            onClick={() => void setCourseReminder(course.id, null)}
          />
        }
      >
        {t.course.reminder(t.format.relativeDay(course.remindOn, today))}
      </Badge>
    </Group>
  );
}
