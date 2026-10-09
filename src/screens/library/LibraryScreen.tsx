import { Stack, Title } from '@mantine/core';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { BlockFormModal } from '../../components/blocks/BlockFormModal';
import { BlockRow } from '../../components/blocks/BlockRow';
import { CourseFormModal } from '../../components/courses/CourseFormModal';
import { ListGroup } from '../../components/list/ListGroup';
import { Page } from '../../components/page/Page';
import { useBlockInfos, useCourses, useToday } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { blocksWithoutCourse } from '../../lib/overview';
import { CourseList } from './CourseList';
import { CreateMenu } from './CreateMenu';
import { EmptyLibrary } from './EmptyLibrary';

export function LibraryScreen() {
  const navigate = useNavigate();
  const t = useMessages();
  const today = useToday();
  const courses = useCourses();
  const infos = useBlockInfos();
  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [blockFormOpen, setBlockFormOpen] = useState(false);

  if (!courses || !infos) return null;

  const looseBlocks = blocksWithoutCourse(infos);
  const createCourse = () => setCourseFormOpen(true);
  const createBlock = () => setBlockFormOpen(true);

  return (
    <Page
      title={t.library.title}
      actions={<CreateMenu onCreateCourse={createCourse} onCreateBlock={createBlock} />}
    >
      <Stack gap="lg">
        {courses.length === 0 && infos.length === 0 && (
          <EmptyLibrary onCreateCourse={createCourse} onCreateBlock={createBlock} />
        )}
        <CourseList courses={courses} infos={infos} />
        {looseBlocks.length > 0 && (
          <Stack gap="xs">
            <Title order={4}>
              {courses.length > 0 ? t.library.blocksWithoutCourse : t.library.blocks}
            </Title>
            <ListGroup>
              {looseBlocks.map((info) => (
                <BlockRow
                  key={info.block.id}
                  info={info}
                  today={today}
                  onClick={() => navigate(`/library/blocks/${info.block.id}`)}
                />
              ))}
            </ListGroup>
          </Stack>
        )}
      </Stack>

      <CourseFormModal
        opened={courseFormOpen}
        onClose={() => setCourseFormOpen(false)}
        onCreated={(id) => navigate(`/library/courses/${id}`)}
      />
      <BlockFormModal
        opened={blockFormOpen}
        onClose={() => setBlockFormOpen(false)}
        onCreated={(id) => navigate(`/library/blocks/${id}`)}
      />
    </Page>
  );
}
