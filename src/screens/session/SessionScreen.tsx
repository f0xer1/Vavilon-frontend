import { Button, Text } from '@mantine/core';
import { useRef } from 'react';
import { Navigate } from 'react-router';
import { useSettings, useToday } from '../../db/hooks';
import { recordSegmentSchedule, saveSession } from '../../db/sessions';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import { answer, currentCard, isFinished, pickSide, type Session } from '../../lib/session';
import type { SrsSettings } from '../../lib/srs';
import { CardView } from './card/CardView';
import { SessionResult } from './result/SessionResult';
import classes from './Session.module.css';
import { SessionHeader } from './SessionHeader';
import { useActiveSession } from './useActiveSession';

async function submitAnswer(session: Session, correct: boolean, today: Day, settings: SrsSettings) {
  const { session: next, finished } = answer(session, correct);
  const schedule = finished ? await recordSegmentSchedule(finished, today, settings) : null;
  const results = schedule
    ? next.results.map((result) => (result === finished ? { ...result, schedule } : result))
    : next.results;
  await saveSession({ ...next, results });
}

export function SessionScreen() {
  const t = useMessages();
  const today = useToday();
  const settings = useSettings();
  const active = useActiveSession(today);
  const answeredAt = useRef<number | null>(null);

  if (active === null) return <Navigate to="/" replace />;
  if (!active) return null;

  const { session, items, blocks } = active;
  if (isFinished(session)) return <SessionResult active={active} today={today} />;

  const card = currentCard(session);
  if (!card) return <Navigate to="/" replace />;

  const onAnswer = (correct: boolean) => {
    if (answeredAt.current === session.answeredCount) return;
    answeredAt.current = session.answeredCount;
    submitAnswer(session, correct, today, settings).catch(() => {
      answeredAt.current = null;
    });
  };

  const item = items.get(card.itemId);
  const block = item && blocks.get(item.blockId);

  return (
    <div className={classes.screen}>
      <SessionHeader session={session} card={card} blocks={blocks} />
      {item && block ? (
        <CardView
          key={session.answeredCount}
          item={item}
          block={block}
          mode={session.mode}
          side={pickSide(session.direction, item.id, card.segment.round)}
          onAnswer={onAnswer}
        />
      ) : (
        <div className={classes.body}>
          <Text ta="center" c="dimmed">
            {t.session.deletedItem}
          </Text>
          <Button onClick={() => onAnswer(true)}>{t.common.actions.next}</Button>
        </div>
      )}
    </div>
  );
}
