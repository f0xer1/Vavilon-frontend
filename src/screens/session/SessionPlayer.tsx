import { Button, Text } from '@mantine/core';
import { Navigate } from 'react-router';
import { useSettings } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import { currentCard, pickSide, roundTally } from '../../lib/session';
import { CardView } from './card/CardView';
import classes from './Session.module.css';
import { SessionHeader } from './SessionHeader';
import type { ActiveSession } from './useActiveSession';
import { useAnswering } from './useAnswering';

export function SessionPlayer({ active, today }: { active: ActiveSession; today: Day }) {
  const t = useMessages();
  const settings = useSettings();
  const { session, items, blocks } = active;
  const { onAnswer, onUndo } = useAnswering(session, today, settings);

  const card = currentCard(session);
  if (!card) return <Navigate to="/" replace />;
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
          tally={roundTally(card.segment)}
          onAnswer={onAnswer}
          onUndo={onUndo}
        />
      ) : (
        <div className={classes.body}>
          <Text ta="center" c="dimmed">
            {t.session.deletedItem}
          </Text>
          <Button onClick={() => void onAnswer(true)}>{t.common.actions.next}</Button>
        </div>
      )}
    </div>
  );
}
