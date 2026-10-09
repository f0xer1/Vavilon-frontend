import { Button } from '@mantine/core';
import { IconPlayerPlay } from '@tabler/icons-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router';
import { readActiveSession } from '../../db/sessions';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import { isFinished } from '../../lib/session';

export function ContinueSessionButton({ today }: { today: Day }) {
  const navigate = useNavigate();
  const t = useMessages();
  const unfinished = useLiveQuery(async () => {
    const session = await readActiveSession(today);
    return session !== null && !isFinished(session);
  }, [today]);
  if (!unfinished) return null;
  return (
    <Button
      size="lg"
      variant="light"
      leftSection={<IconPlayerPlay size={20} />}
      onClick={() => navigate('/session')}
    >
      {t.today.continueSession}
    </Button>
  );
}
