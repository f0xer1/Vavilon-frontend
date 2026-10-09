import type { Course } from '../../db/types';
import type { LanguagePair } from '../../lib/languages';
import { type BlockInfo, blocksOfCourse, commonLanguagePair } from '../../lib/overview';
import type { SessionKind } from '../../lib/session';

export interface StartRequest {
  kind: SessionKind;
  title: string;
  blockIds: string[];
  courseId?: string;
  languagePair: LanguagePair | null;
  hint?: string;
}

export function singleBlockRequest(info: BlockInfo, hint?: string): StartRequest {
  return {
    kind: 'blocks',
    title: info.block.title,
    blockIds: [info.block.id],
    languagePair: info.block,
    hint,
  };
}

export function reviewAllRequest(blocks: BlockInfo[]): StartRequest {
  return {
    kind: 'blocks',
    title: 'Усі повторення на сьогодні',
    blockIds: blocks.map((info) => info.block.id),
    languagePair: commonLanguagePair(blocks),
  };
}

export function courseRequest(course: Course, infos: BlockInfo[]): StartRequest {
  const blocks = blocksOfCourse(infos, course.id).filter((info) => info.itemCount > 0);
  return {
    kind: 'course',
    title: course.title,
    courseId: course.id,
    blockIds: blocks.map((info) => info.block.id),
    languagePair: commonLanguagePair(blocks),
    hint: 'Блоки йдуть по черзі. У розклад зараховуються лише ті, що на повторенні сьогодні.',
  };
}

export function remindersRequest(): StartRequest {
  return { kind: 'reminders', title: 'Нагадування', blockIds: [], languagePair: null };
}
