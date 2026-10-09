import { type Day, relativeDay } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';
import type { BlockStatus } from '../../lib/srs';

export function startButtonLabel(status: BlockStatus): string {
  if (status === 'new') return 'Learn';
  if (status === 'scheduled') return 'Practice';
  return 'Review';
}

export function sessionHint(info: BlockInfo, today: Day): string | undefined {
  if (info.status === 'scheduled' && info.progress.dueOn) {
    const when = relativeDay(info.progress.dueOn, today);
    return `Next review: ${when}. This is free practice — the schedule won’t change.`;
  }
  if (info.status === 'overdue') {
    return 'The block is overdue beyond its grace period — after this session it restarts from stage 1.';
  }
  return undefined;
}
