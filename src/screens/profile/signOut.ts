import { notifications } from '@mantine/notifications';
import { confirm } from '../../components/dialogs/confirm';
import { clearLocalData } from '../../db/localData';
import { getMeta } from '../../db/meta';
import { api } from '../../sync/api';
import { countPendingChanges } from '../../sync/exchange';

async function confirmSignOut(everywhere: boolean): Promise<boolean> {
  const pending = await countPendingChanges();
  return confirm({
    title: everywhere ? 'Вийти на всіх пристроях?' : 'Вийти?',
    message:
      pending > 0
        ? `Є несинхронізовані зміни (${pending}) — вони пропадуть. Дані з цього пристрою буде видалено.`
        : 'Дані з цього пристрою буде видалено. На сервері вони лишаються.',
    confirmLabel: 'Вийти',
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
    notifications.show({ color: 'red', message: 'Немає зв’язку з сервером — спробуй пізніше' });
    return;
  }
  await clearLocalData();
  window.location.replace('/login');
}
