import { Alert, Button } from '@mantine/core';
import { useNavigate } from 'react-router';
import { useMeta } from '../../db/hooks';

export function SyncBanner() {
  const syncState = useMeta('syncState');
  const navigate = useNavigate();
  if (syncState.value?.status !== 'unauthorized') return null;
  return (
    <Alert color="orange" radius={0} title="Синхронізація зупинена">
      Сесія завершилась. Дані на цьому пристрої в безпеці — увійди знову, щоб синхронізувати.
      <Button size="xs" mt="xs" display="block" onClick={() => navigate('/login')}>
        Увійти
      </Button>
    </Alert>
  );
}
