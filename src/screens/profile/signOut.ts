import { notifications } from '@mantine/notifications';
import { confirm } from '../../components/dialogs/confirm';
import { clearLocalData } from '../../db/localData';
import { getMeta } from '../../db/meta';
import type { Messages } from '../../i18n/messages';
import { api } from '../../sync/api';
import { countPendingChanges } from '../../sync/exchange';

async function confirmSignOut(t: Messages, everywhere: boolean): Promise<boolean> {
  const pending = await countPendingChanges();
  const texts = t.profile.signOut;
  return confirm({
    title: everywhere ? texts.confirmEverywhereTitle : texts.confirmTitle,
    message: pending > 0 ? texts.pendingChanges(pending) : texts.deviceDataDeleted,
    confirmLabel: texts.signOut,
    cancelLabel: t.common.actions.cancel,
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

export async function signOut(t: Messages, everywhere: boolean): Promise<void> {
  const auth = await getMeta('auth');
  if (!auth || !(await confirmSignOut(t, everywhere))) return;
  if (!(await endServerSession(auth.token, everywhere))) {
    notifications.show({ color: 'red', message: t.profile.signOut.serverUnreachable });
    return;
  }
  await clearLocalData();
  window.location.replace('/login');
}
