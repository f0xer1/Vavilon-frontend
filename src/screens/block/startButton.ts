import { type Day, relativeDay } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';
import type { BlockStatus } from '../../lib/srs';

export function startButtonLabel(status: BlockStatus): string {
  if (status === 'new') return 'Вивчити';
  if (status === 'scheduled') return 'Практика';
  return 'Повторити';
}

export function sessionHint(info: BlockInfo, today: Day): string | undefined {
  if (info.status === 'scheduled' && info.progress.dueOn) {
    const when = relativeDay(info.progress.dueOn, today);
    return `Повторення ${when}. Зараз це вільна практика — розклад не зміниться.`;
  }
  if (info.status === 'overdue') {
    return 'Блок прострочено більше, ніж дозволяє запас, — після проходження він почне з першого етапу.';
  }
  return undefined;
}
