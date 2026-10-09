import type { Course } from '../../db/types';
import type { Messages } from '../../i18n/messages';
import type { LanguagePair } from '../../lib/languages';
import { type Level, lowestLevel } from '../../lib/level';
import { type BlockInfo, blocksOfCourse, commonLanguagePair } from '../../lib/overview';
import type { SessionKind } from '../../lib/session';

export interface StartRequest {
  kind: SessionKind;
  title: string;
  blockIds: string[];
  courseId?: string;
  languagePair: LanguagePair | null;
  level: Level;
  hint?: string;
}

const REMINDERS_LEVEL: Level = 2;
const levelForBlocks = (blocks: BlockInfo[]) =>
  lowestLevel(blocks.map((info) => info.suggestedLevel));

export function singleBlockRequest(info: BlockInfo, hint?: string): StartRequest {
  return {
    kind: 'blocks',
    title: info.block.title,
    blockIds: [info.block.id],
    languagePair: info.block,
    level: info.suggestedLevel,
    hint,
  };
}

export function reviewAllRequest(t: Messages, blocks: BlockInfo[]): StartRequest {
  return {
    kind: 'blocks',
    title: t.startSession.allReviewsTitle,
    blockIds: blocks.map((info) => info.block.id),
    languagePair: commonLanguagePair(blocks),
    level: levelForBlocks(blocks),
  };
}

export function courseRequest(t: Messages, course: Course, infos: BlockInfo[]): StartRequest {
  const blocks = blocksOfCourse(infos, course.id).filter((info) => info.itemCount > 0);
  return {
    kind: 'course',
    title: course.title,
    courseId: course.id,
    blockIds: blocks.map((info) => info.block.id),
    languagePair: commonLanguagePair(blocks),
    level: levelForBlocks(blocks),
    hint: t.startSession.courseHint,
  };
}

export function remindersRequest(t: Messages): StartRequest {
  return {
    kind: 'reminders',
    title: t.startSession.remindersTitle,
    blockIds: [],
    languagePair: null,
    level: REMINDERS_LEVEL,
  };
}
