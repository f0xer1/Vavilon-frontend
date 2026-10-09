import { Alert, Button } from '@mantine/core';
import { useNavigate } from 'react-router';
import { useMeta } from '../../db/hooks';

export function SyncBanner() {
  const syncState = useMeta('syncState');
  const navigate = useNavigate();
  if (syncState.value?.status !== 'unauthorized') return null;
  return (
    <Alert color="orange" radius={0} title="Sign in to sync">
      Your session has ended. Data on this device is safe.
      <Button size="xs" mt="xs" display="block" onClick={() => navigate('/login')}>
        Sign in
      </Button>
    </Alert>
  );
}
