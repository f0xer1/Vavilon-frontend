import { Button, Stack } from '@mantine/core';
import { IconPlayerPlay } from '@tabler/icons-react';
import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { BlockFormModal } from '../../components/blocks/BlockFormModal';
import { DateDialog } from '../../components/dialogs/DateDialog';
import { Page } from '../../components/page/Page';
import { StartSessionDrawer } from '../../components/session/StartSessionDrawer';
import { type StartRequest, singleBlockRequest } from '../../components/session/startRequests';
import { useBlockInfos, useBlockItems, useToday } from '../../db/hooks';
import { rescheduleBlock } from '../../db/progress';
import { useMessages } from '../../i18n/context';
import { AddItemButtons } from './AddItemButtons';
import { BlockActionsMenu } from './BlockActionsMenu';
import { BlockItemList } from './BlockItemList';
import { BlockSummary } from './BlockSummary';
import { sessionHint, startButtonLabel } from './startButton';

export function BlockScreen() {
  const { blockId } = useParams();
  const t = useMessages();
  const today = useToday();
  const infos = useBlockInfos();
  const items = useBlockItems(blockId);
  const [editing, setEditing] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [request, setRequest] = useState<StartRequest | null>(null);

  if (!infos || !items) return null;
  const info = infos.find((candidate) => candidate.block.id === blockId);
  if (!info) return <Navigate to="/library" replace />;

  const { block, status, progress } = info;
  const backTo = block.courseId ? `/library/courses/${block.courseId}` : '/library';

  return (
    <Page
      title={block.title}
      backTo={backTo}
      actions={
        <BlockActionsMenu
          info={info}
          today={today}
          backTo={backTo}
          onEdit={() => setEditing(true)}
          onReschedule={() => setRescheduling(true)}
        />
      }
    >
      <Stack gap="md">
        <BlockSummary info={info} today={today} />
        {items.length > 0 && (
          <Button
            size="lg"
            variant={status === 'scheduled' ? 'light' : 'filled'}
            leftSection={<IconPlayerPlay size={20} />}
            onClick={() => setRequest(singleBlockRequest(info, sessionHint(t, info, today)))}
          >
            {startButtonLabel(t, status)}
          </Button>
        )}
        <AddItemButtons blockId={block.id} />
        <BlockItemList blockId={block.id} items={items} />
      </Stack>

      <BlockFormModal opened={editing} onClose={() => setEditing(false)} block={block} />
      <DateDialog
        opened={rescheduling}
        onClose={() => setRescheduling(false)}
        title={t.block.rescheduleTitle}
        today={today}
        initial={progress.dueOn}
        onSave={(day) => {
          void rescheduleBlock(block.id, day, today);
          setRescheduling(false);
        }}
      />
      <StartSessionDrawer request={request} onClose={() => setRequest(null)} />
    </Page>
  );
}
