import { Badge, CloseButton, Group } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { setCourseReminder } from '../../db/courses';
import type { Course } from '../../db/types';
import { type Day, relativeDay } from '../../lib/day';

export function CourseReminderBadge({ course, today }: { course: Course; today: Day }) {
  if (!course.remindOn) return null;
  return (
    <Group gap={4}>
      <Badge
        size="lg"
        variant="light"
        leftSection={<IconBell size={14} />}
        rightSection={
          <CloseButton
            size="xs"
            aria-label="Прибрати нагадування"
            onClick={() => void setCourseReminder(course.id, null)}
          />
        }
      >
        Нагадування: {relativeDay(course.remindOn, today)}
      </Badge>
    </Group>
  );
}
