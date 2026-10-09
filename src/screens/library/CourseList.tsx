import { Stack, Title } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { ListGroup } from '../../components/list/ListGroup';
import { ListRow } from '../../components/list/ListRow';
import type { Course } from '../../db/types';
import { useMessages } from '../../i18n/context';
import { type BlockInfo, blocksOfCourse } from '../../lib/overview';

export function CourseList({ courses, infos }: { courses: Course[]; infos: BlockInfo[] }) {
  const navigate = useNavigate();
  const t = useMessages();
  if (courses.length === 0) return null;
  return (
    <Stack gap="xs">
      <Title order={4}>{t.library.courses}</Title>
      <ListGroup>
        {courses.map((course) => (
          <ListRow
            key={course.id}
            title={course.title}
            details={t.common.counts.blocks(blocksOfCourse(infos, course.id).length)}
            aside={<IconChevronRight size={18} color="var(--mantine-color-dimmed)" />}
            onClick={() => navigate(`/library/courses/${course.id}`)}
          />
        ))}
      </ListGroup>
    </Stack>
  );
}
