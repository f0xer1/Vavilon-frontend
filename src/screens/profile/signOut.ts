import { notifications } from '@mantine/notifications';
import { confirm } from '../../components/dialogs/confirm';
import { clearLocalData } from '../../db/localData';
import { getMeta } from '../../db/meta';
import { pluralize } from '../../lib/plural';
import { api } from '../../sync/api';
import { countPendingChanges } from '../../sync/exchange';

async function confirmSignOut(everywhere: boolean): Promise<boolean> {
  const pending = await countPendingChanges();
  return confirm({
    title: everywhere ? 'Sign out everywhere?' : 'Sign out?',
    message:
      pending > 0
        ? `${pluralize(pending, 'unsynced change')} will be lost. Data on this device will be deleted.`
        : 'Data on this device will be deleted. It stays on the server.',
    confirmLabel: 'Sign out',
    danger: true,
  });
}

async function endServerSession(token: string, everywhere: boolean): Promise<boolean> {
  try {
    if (everywhere) await api.logoutEverywhere(token);
    else await api.logout(token);
    return true;
  } catch {
    return !everywhere;
  }
}

export async function signOut(everywhere: boolean): Promise<void> {
  const auth = await getMeta('auth');
  if (!auth || !(await confirmSignOut(everywhere))) return;
  if (!(await endServerSession(auth.token, everywhere))) {
    notifications.show({ color: 'red', message: 'Can’t reach the server — try again later' });
    return;
  }
  await clearLocalData();
  window.location.replace('/login');
}
