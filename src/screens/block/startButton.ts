import type { Messages } from '../../i18n/messages';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';
import type { BlockStatus } from '../../lib/srs';

export function startButtonLabel(t: Messages, status: BlockStatus): string {
  if (status === 'new') return t.block.startButton.learn;
  if (status === 'scheduled') return t.block.startButton.practice;
  return t.block.startButton.review;
}

export function sessionHint(t: Messages, info: BlockInfo, today: Day): string | undefined {
  if (info.status === 'scheduled' && info.progress.dueOn) {
    const when = t.format.relativeDay(info.progress.dueOn, today);
    return t.block.startButton.freePracticeHint(when);
  }
  if (info.status === 'overdue') return t.block.startButton.overdueHint;
  return undefined;
}
