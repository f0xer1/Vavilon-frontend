import { useRef, useState } from 'react';
import { recordSegmentSchedule, saveSession } from '../../db/sessions';
import type { Day } from '../../lib/day';
import { answer, type Session } from '../../lib/session';
import type { SrsSettings } from '../../lib/srs';

async function submitAnswer(
  session: Session,
  correct: boolean,
  today: Day,
  settings: SrsSettings,
): Promise<{ blockFinished: boolean }> {
  const { session: next, finished } = answer(session, correct);
  const schedule = finished ? await recordSegmentSchedule(finished, today, settings) : null;
  const results = schedule
    ? next.results.map((result) => (result === finished ? { ...result, schedule } : result))
    : next.results;
  await saveSession({ ...next, results });
  return { blockFinished: finished !== null };
}

const isStepBefore = (previous: Session | null, session: Session): previous is Session =>
  previous !== null &&
  previous.id === session.id &&
  previous.answeredCount === session.answeredCount - 1;

export function useAnswering(session: Session, today: Day, settings: SrsSettings) {
  const answeredAt = useRef<number | null>(null);
  const [previous, setPrevious] = useState<Session | null>(null);

  const onAnswer = (correct: boolean) => {
    if (answeredAt.current === session.answeredCount) return;
    answeredAt.current = session.answeredCount;
    submitAnswer(session, correct, today, settings)
      .then(({ blockFinished }) => setPrevious(blockFinished ? null : session))
      .catch(() => {
        answeredAt.current = null;
      });
  };

  const undo = (target: Session) => () => {
    answeredAt.current = null;
    setPrevious(null);
    void saveSession(target);
  };

  return { onAnswer, onUndo: isStepBefore(previous, session) ? undo(previous) : undefined };
}
