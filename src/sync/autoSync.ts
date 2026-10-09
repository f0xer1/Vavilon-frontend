import { onLocalChange } from '../db/changes';
import { getMeta, type SyncState, setMeta } from '../db/meta';
import { ApiError, api } from './api';
import { exchangeAllChanges, type Transport } from './exchange';

const DEBOUNCE_AFTER_LOCAL_CHANGE_MS = 2000;
const RETRY_DELAYS_MS = [15_000, 30_000, 60_000, 120_000, 300_000, 600_000];

let running = false;
let rerunRequested = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let consecutiveFailures = 0;

async function updateSyncState(patch: Partial<SyncState>): Promise<void> {
  const current = (await getMeta('syncState')) ?? {
    status: 'idle',
    lastSyncAt: null,
    error: null,
  };
  await setMeta('syncState', { ...current, ...patch });
}

function scheduleSync(delayMs: number): void {
  clearTimeout(timer);
  timer = setTimeout(() => void syncNow(), delayMs);
}

function retryDelay(): number {
  const index = Math.min(consecutiveFailures, RETRY_DELAYS_MS.length - 1);
  return RETRY_DELAYS_MS[index] ?? 600_000;
}

async function handleFailure(error: unknown): Promise<void> {
  if (error instanceof ApiError && error.isUnauthorized) {
    await updateSyncState({ status: 'unauthorized', error: null });
    return;
  }
  const offline = error instanceof ApiError && error.isNetworkError;
  await updateSyncState({
    status: offline ? 'offline' : 'error',
    error: error instanceof Error ? error.message : String(error),
  });
  scheduleSync(retryDelay());
  consecutiveFailures += 1;
}

export async function syncNow(transport: Transport = api.sync): Promise<void> {
  clearTimeout(timer);
  if (running) {
    rerunRequested = true;
    return;
  }
  const auth = await getMeta('auth');
  if (!auth) return;
  if (!navigator.onLine) {
    await updateSyncState({ status: 'offline' });
    return;
  }

  running = true;
  try {
    await updateSyncState({ status: 'syncing', error: null });
    await exchangeAllChanges(auth.token, transport);
    consecutiveFailures = 0;
    await updateSyncState({ status: 'idle', lastSyncAt: Date.now(), error: null });
  } catch (error) {
    await handleFailure(error);
  } finally {
    running = false;
    if (rerunRequested) {
      rerunRequested = false;
      scheduleSync(0);
    }
  }
}

export function startAutoSync(): () => void {
  const syncWhenVisible = () => {
    if (document.visibilityState === 'visible') void syncNow();
  };
  const syncWhenOnline = () => void syncNow();
  const stopListeningToChanges = onLocalChange(() => scheduleSync(DEBOUNCE_AFTER_LOCAL_CHANGE_MS));
  document.addEventListener('visibilitychange', syncWhenVisible);
  window.addEventListener('online', syncWhenOnline);
  void syncNow();

  return () => {
    stopListeningToChanges();
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', syncWhenVisible);
    window.removeEventListener('online', syncWhenOnline);
  };
}
