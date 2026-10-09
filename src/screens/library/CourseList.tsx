import { Group, Paper, Stack, Text, Title, UnstyledButton } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import type { Course } from '../../db/types';
import { type BlockInfo, blocksOfCourse } from '../../lib/overview';

export function CourseList({ courses, infos }: { courses: Course[]; infos: BlockInfo[] }) {
  const navigate = useNavigate();
  if (courses.length === 0) return null;
  return (
    <Stack gap="xs">
      <Title order={4}>Курси</Title>
      {courses.map((course) => (
        <Paper key={course.id} withBorder>
          <UnstyledButton w="100%" p="sm" onClick={() => navigate(`/library/courses/${course.id}`)}>
            <Group justify="space-between" wrap="nowrap">
              <div style={{ minWidth: 0 }}>
                <Text fw={600} truncate>
                  {course.title}
                </Text>
                <Text size="sm" c="dimmed">
                  {blocksOfCourse(infos, course.id).length} бл.
                </Text>
              </div>
              <IconChevronRight size={18} color="var(--mantine-color-dimmed)" />
            </Group>
          </UnstyledButton>
        </Paper>
      ))}
    </Stack>
  );
}
