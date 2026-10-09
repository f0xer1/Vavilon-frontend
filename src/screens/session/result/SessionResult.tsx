import { Button, Stack, ThemeIcon, Title } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { ListGroup } from '../../../components/list/ListGroup';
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
      <Stack gap="lg" py="lg" flex={1}>
        <Stack gap="sm" align="center" pt="xl">
          <ThemeIcon size={64} radius="xl" variant="light" color="green">
            <IconCheck size={36} />
          </ThemeIcon>
          <Title order={2} ta="center">
            {t.session.result.title}
          </Title>
        </Stack>
        <ListGroup>
          {session.results.map((result) => (
            <ResultRow
              key={result.blockId ?? 'reminders'}
              result={result}
              block={result.blockId ? blocks.get(result.blockId) : undefined}
              nextLevel={nextLevelFor(result.blockId)}
              today={today}
            />
          ))}
        </ListGroup>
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
