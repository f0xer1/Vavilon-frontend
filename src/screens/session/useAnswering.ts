import { notifications } from '@mantine/notifications';
import { useRef, useState } from 'react';
import { recordSegmentSchedule, saveSession } from '../../db/sessions';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import { answer, isPreviousStep, type Session } from '../../lib/session';
import type { SrsSettings } from '../../lib/srs';

async function submitAnswer(
  session: Session,
  correct: boolean,
  today: Day,
  settings: SrsSettings,
): Promise<{ blockFinished: boolean }> {
  const { session: next, finished } = answer(session, correct);
  const schedule = finished
    ? await recordSegmentSchedule(finished, session, today, settings)
    : null;
  const results = schedule
    ? next.results.map((result) => (result === finished ? { ...result, schedule } : result))
    : next.results;
  await saveSession({ ...next, results });
  return { blockFinished: finished !== null };
}

export function useAnswering(session: Session, today: Day, settings: SrsSettings) {
  const t = useMessages();
  const answeredAt = useRef<number | null>(null);
  const [previous, setPrevious] = useState<Session | null>(null);

  const onAnswer = async (correct: boolean): Promise<boolean> => {
    if (answeredAt.current === session.answeredCount) return true;
    answeredAt.current = session.answeredCount;
    try {
      const { blockFinished } = await submitAnswer(session, correct, today, settings);
      setPrevious(blockFinished ? null : session);
      return true;
    } catch {
      answeredAt.current = null;
      notifications.show({ color: 'red', message: t.session.saveFailed });
      return false;
    }
  };

  const undo = (target: Session) => () => {
    answeredAt.current = null;
    setPrevious(null);
    void saveSession(target);
  };

  return { onAnswer, onUndo: isPreviousStep(previous, session) ? undo(previous) : undefined };
}
