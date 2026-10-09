import { Alert, Button } from '@mantine/core';
import { useNavigate } from 'react-router';
import { useMeta } from '../../db/hooks';
import { useMessages } from '../../i18n/context';

export function SyncBanner() {
  const t = useMessages();
  const syncState = useMeta('syncState');
  const navigate = useNavigate();
  if (syncState.value?.status !== 'unauthorized') return null;
  return (
    <Alert color="orange" radius={0} title={t.app.syncBanner.title}>
      {t.app.syncBanner.message}
      <Button size="xs" mt="xs" display="block" onClick={() => navigate('/login')}>
        {t.app.syncBanner.signIn}
      </Button>
    </Alert>
  );
}
