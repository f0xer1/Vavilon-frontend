import { Button, Drawer, SegmentedControl, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMeta, useToday } from '../../db/hooks';
import type { SessionPrefs } from '../../db/meta';
import {
  DEFAULT_SESSION_PREFS,
  readActiveSession,
  startBlocksSession,
  startRemindersSession,
} from '../../db/sessions';
import { useMessages } from '../../i18n/context';
import type { Messages } from '../../i18n/messages';
import type { Day } from '../../lib/day';
import { isFinished, type SessionDirection, type SessionMode } from '../../lib/session';
import { confirm } from '../dialogs/confirm';
import { directionOptions } from './directionLabels';
import type { StartRequest } from './startRequests';

const MODES: SessionMode[] = ['flip', 'write'];

async function confirmReplacingUnfinishedSession(t: Messages, today: Day): Promise<boolean> {
  const active = await readActiveSession(today);
  if (!active || isFinished(active)) return true;
  return confirm({
    title: t.startSession.replaceSession.title,
    message: t.startSession.replaceSession.message,
    confirmLabel: t.startSession.replaceSession.confirm,
    cancelLabel: t.common.actions.cancel,
  });
}

async function startSession(request: StartRequest, today: Day, prefs: SessionPrefs) {
  if (request.kind === 'reminders') {
    await startRemindersSession(today, prefs);
    return;
  }
  await startBlocksSession({
    kind: request.kind,
    blockIds: request.blockIds,
    courseId: request.courseId,
    day: today,
    prefs,
  });
}

interface StartSessionDrawerProps {
  request: StartRequest | null;
  onClose: () => void;
}

export function StartSessionDrawer({ request, onClose }: StartSessionDrawerProps) {
  const savedPrefs = useMeta('sessionPrefs');
  return (
    <Drawer
      opened={request !== null}
      onClose={onClose}
      position="bottom"
      title={request?.title}
      styles={{
        content: { height: 'auto', maxHeight: '90dvh' },
        body: { paddingBottom: 'calc(var(--mantine-spacing-md) + env(safe-area-inset-bottom))' },
      }}
    >
      {request && !savedPrefs.loading && (
        <StartSessionForm
          request={request}
          initialPrefs={savedPrefs.value ?? DEFAULT_SESSION_PREFS}
          onStarted={onClose}
        />
      )}
    </Drawer>
  );
}

interface StartSessionFormProps {
  request: StartRequest;
  initialPrefs: SessionPrefs;
  onStarted: () => void;
}

function StartSessionForm({ request, initialPrefs, onStarted }: StartSessionFormProps) {
  const t = useMessages();
  const navigate = useNavigate();
  const today = useToday();
  const [mode, setMode] = useState<SessionMode>(initialPrefs.mode);
  const [direction, setDirection] = useState<SessionDirection>(initialPrefs.direction);
  const [starting, setStarting] = useState(false);

  const start = async () => {
    if (!(await confirmReplacingUnfinishedSession(t, today))) return;
    setStarting(true);
    await startSession(request, today, { mode, direction });
    onStarted();
    navigate('/session');
  };

  return (
    <Stack>
      {request.hint && (
        <Text size="sm" c="dimmed">
          {request.hint}
        </Text>
      )}
      <SegmentedControl
        value={mode}
        onChange={setMode}
        data={MODES.map((value) => ({ value, label: t.startSession.modes[value] }))}
      />
      <SegmentedControl
        orientation="vertical"
        value={direction}
        onChange={setDirection}
        data={directionOptions(t, request.languagePair)}
      />
      <Button size="lg" loading={starting} onClick={() => void start()}>
        {t.common.actions.start}
      </Button>
    </Stack>
  );
}
