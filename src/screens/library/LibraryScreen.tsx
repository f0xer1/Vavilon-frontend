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
import { BookList } from '../books/BookList';
import { CourseList } from './CourseList';
import { CreateMenu } from './CreateMenu';
import { EmptyLibrary } from './EmptyLibrary';
import { type LibraryTab, LibraryTabs } from './LibraryTabs';

export function LibraryScreen({ tab }: { tab: LibraryTab }) {
  const navigate = useNavigate();
  const t = useMessages();
  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [blockFormOpen, setBlockFormOpen] = useState(false);
  const createCourse = () => setCourseFormOpen(true);
  const createBlock = () => setBlockFormOpen(true);

  return (
    <Page
      title={t.library.title}
      actions={
        tab === 'courses' ? (
          <CreateMenu onCreateCourse={createCourse} onCreateBlock={createBlock} />
        ) : undefined
      }
    >
      <Stack gap="lg">
        <LibraryTabs tab={tab} />
        {tab === 'courses' ? (
          <CourseLibrary onCreateCourse={createCourse} onCreateBlock={createBlock} />
        ) : (
          <BookList />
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

interface CourseLibraryProps {
  onCreateCourse: () => void;
  onCreateBlock: () => void;
}

function CourseLibrary({ onCreateCourse, onCreateBlock }: CourseLibraryProps) {
  const navigate = useNavigate();
  const t = useMessages();
  const today = useToday();
  const courses = useCourses();
  const infos = useBlockInfos();

  if (!courses || !infos) return null;
  const looseBlocks = blocksWithoutCourse(infos);

  return (
    <>
      {courses.length === 0 && infos.length === 0 && (
        <EmptyLibrary onCreateCourse={onCreateCourse} onCreateBlock={onCreateBlock} />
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
    </>
  );
}
