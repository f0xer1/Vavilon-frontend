import { Button, EmptyState, Stack } from '@mantine/core';
import { IconPlayerPlay, IconPlus, IconSquareOff } from '@tabler/icons-react';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { BlockFormModal } from '../../components/blocks/BlockFormModal';
import { BlockRow } from '../../components/blocks/BlockRow';
import { CourseFormModal } from '../../components/courses/CourseFormModal';
import { DateDialog } from '../../components/dialogs/DateDialog';
import { ListGroup } from '../../components/list/ListGroup';
import { Page } from '../../components/page/Page';
import { StartSessionDrawer } from '../../components/session/StartSessionDrawer';
import { courseRequest, type StartRequest } from '../../components/session/startRequests';
import { setCourseReminder } from '../../db/courses';
import { useBlockInfos, useCourse, useToday } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { blocksOfCourse } from '../../lib/overview';
import { CourseActionsMenu } from './CourseActionsMenu';
import { CourseReminderBadge } from './CourseReminderBadge';

export function CourseScreen() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const t = useMessages();
  const today = useToday();
  const course = useCourse(courseId);
  const infos = useBlockInfos();
  const [renaming, setRenaming] = useState(false);
  const [creatingBlock, setCreatingBlock] = useState(false);
  const [settingReminder, setSettingReminder] = useState(false);
  const [request, setRequest] = useState<StartRequest | null>(null);

  if (course === null) return <Navigate to="/library" replace />;
  if (!course || !infos) return null;

  const blocks = blocksOfCourse(infos, course.id);
  const canRun = blocks.some((info) => info.itemCount > 0);
  const saveReminder = (remindOn: string | null) => {
    void setCourseReminder(course.id, remindOn);
    setSettingReminder(false);
  };

  return (
    <Page
      title={course.title}
      backTo="/library"
      actions={
        <CourseActionsMenu
          course={course}
          onRename={() => setRenaming(true)}
          onRemind={() => setSettingReminder(true)}
        />
      }
    >
      <Stack gap="md">
        <CourseReminderBadge course={course} today={today} />
        {canRun && (
          <Button
            size="lg"
            leftSection={<IconPlayerPlay size={20} />}
            onClick={() => setRequest(courseRequest(t, course, infos))}
          >
            {t.course.start}
          </Button>
        )}
        {blocks.length === 0 && <EmptyState icon={<IconSquareOff />} title={t.course.empty} />}
        {blocks.length > 0 && (
          <ListGroup>
            {blocks.map((info) => (
              <BlockRow
                key={info.block.id}
                info={info}
                today={today}
                showCourse={false}
                onClick={() => navigate(`/library/blocks/${info.block.id}`)}
              />
            ))}
          </ListGroup>
        )}
        <Button
          variant="light"
          leftSection={<IconPlus size={18} />}
          onClick={() => setCreatingBlock(true)}
        >
          {t.common.kinds.block}
        </Button>
      </Stack>

      <CourseFormModal opened={renaming} onClose={() => setRenaming(false)} course={course} />
      <BlockFormModal
        opened={creatingBlock}
        onClose={() => setCreatingBlock(false)}
        defaultCourseId={course.id}
        onCreated={(id) => navigate(`/library/blocks/${id}`)}
      />
      <DateDialog
        opened={settingReminder}
        onClose={() => setSettingReminder(false)}
        title={t.course.reminderTitle}
        today={today}
        initial={course.remindOn}
        onSave={saveReminder}
        onClear={course.remindOn ? () => saveReminder(null) : undefined}
      />
      <StartSessionDrawer request={request} onClose={() => setRequest(null)} />
    </Page>
  );
}
