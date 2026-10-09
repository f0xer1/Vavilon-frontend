import { Button, Stack, Title } from '@mantine/core';
import { useNavigate } from 'react-router';
import { useBlockInfos } from '../../../db/hooks';
import { finishSession } from '../../../db/sessions';
import { useMessages } from '../../../i18n/context';
import type { Day } from '../../../lib/day';
import { levelOf } from '../../../lib/level';
import classes from '../Session.module.css';
import type { ActiveSession } from '../useActiveSession';
import { MissedItems } from './MissedItems';
import { ResultRow } from './ResultRow';

export function SessionResult({ active, today }: { active: ActiveSession; today: Day }) {
  const t = useMessages();
  const navigate = useNavigate();
  const { session, items, blocks } = active;
  const infos = useBlockInfos();
  const missedIds = [...new Set(session.results.flatMap((result) => result.everMissed))];
  const currentLevel = levelOf(session);
  const nextLevelFor = (blockId: string | null) => {
    const info = blockId ? infos?.find((candidate) => candidate.block.id === blockId) : undefined;
    const next = info?.suggestedLevel;
    return next !== undefined && currentLevel !== null && next > currentLevel ? next : undefined;
  };

  const done = async () => {
    await finishSession(session);
    navigate('/', { replace: true });
  };

  return (
    <div className={classes.screen}>
      <Stack gap="md" py="lg" flex={1}>
        <Title order={2} ta="center">
          {t.session.result.title}
        </Title>
        {session.results.map((result) => (
          <ResultRow
            key={result.blockId ?? 'reminders'}
            result={result}
            block={result.blockId ? blocks.get(result.blockId) : undefined}
            nextLevel={nextLevelFor(result.blockId)}
            today={today}
          />
        ))}
        <MissedItems itemIds={missedIds} items={items} today={today} />
      </Stack>
      <div className={classes.footer}>
        <Button size="lg" fullWidth onClick={() => void done()}>
          {t.common.actions.done}
        </Button>
      </div>
    </div>
  );
}
