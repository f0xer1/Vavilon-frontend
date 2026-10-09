import type { Day } from './day';

export type SessionMode = 'flip' | 'write';
export type SessionDirection = 'forward' | 'backward' | 'mixed';
export type SessionKind = 'blocks' | 'course' | 'reminders';
export type Side = 'forward' | 'backward';

export interface SessionPrefs {
  mode: SessionMode;
  direction: SessionDirection;
}

export interface Segment {
  blockId: string | null;
  itemIds: string[];
  remaining: string[];
  failedThisRound: string[];
  round: number;
  roundSize: number;
  correctOnFirstTry: number;
  everMissed: string[];
  done: boolean;
}

export interface ScheduleOutcome {
  counted: boolean;
  stage: number;
  dueOn: Day | null;
}

export interface SegmentResult {
  blockId: string | null;
  firstTryPct: number;
  everMissed: string[];
  schedule?: ScheduleOutcome;
}

export interface Session {
  id: string;
  kind: SessionKind;
  courseId: string | null;
  day: Day;
  mode: SessionMode;
  direction: SessionDirection;
  segments: Segment[];
  currentSegmentIndex: number;
  answeredCount: number;
  results: SegmentResult[];
}

export type Random = () => number;

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j] as T, shuffled[i] as T];
  }
  return shuffled;
}

export interface NewSession {
  id: string;
  kind: SessionKind;
  courseId?: string | null;
  day: Day;
  mode: SessionMode;
  direction: SessionDirection;
  segments: { blockId: string | null; itemIds: string[] }[];
}

function newSegment(
  source: { blockId: string | null; itemIds: string[] },
  random: Random,
): Segment {
  return {
    blockId: source.blockId,
    itemIds: [...source.itemIds],
    remaining: shuffle(source.itemIds, random),
    failedThisRound: [],
    round: 1,
    roundSize: source.itemIds.length,
    correctOnFirstTry: 0,
    everMissed: [],
    done: false,
  };
}

export function createSession(input: NewSession, random: Random = Math.random): Session {
  return {
    id: input.id,
    kind: input.kind,
    courseId: input.courseId ?? null,
    day: input.day,
    mode: input.mode,
    direction: input.direction,
    segments: input.segments
      .filter((source) => source.itemIds.length > 0)
      .map((source) => newSegment(source, random)),
    currentSegmentIndex: 0,
    answeredCount: 0,
    results: [],
  };
}

export function isFinished(session: Session): boolean {
  return session.currentSegmentIndex >= session.segments.length;
}

export interface CurrentCard {
  segment: Segment;
  segmentIndex: number;
  itemId: string;
}

export function currentCard(session: Session): CurrentCard | null {
  const segment = session.segments[session.currentSegmentIndex];
  const itemId = segment?.remaining[0];
  if (!segment || itemId === undefined) return null;
  return { segment, segmentIndex: session.currentSegmentIndex, itemId };
}

function recordAnswer(segment: Segment, itemId: string, correct: boolean): Segment {
  const firstRound = segment.round === 1;
  const alreadyMissed = segment.everMissed.includes(itemId);
  return {
    ...segment,
    remaining: segment.remaining.slice(1),
    failedThisRound: correct ? segment.failedThisRound : [...segment.failedThisRound, itemId],
    correctOnFirstTry: segment.correctOnFirstTry + (correct && firstRound ? 1 : 0),
    everMissed: correct || alreadyMissed ? segment.everMissed : [...segment.everMissed, itemId],
  };
}

function startNextRound(segment: Segment, random: Random): Segment {
  return {
    ...segment,
    remaining: shuffle(segment.failedThisRound, random),
    roundSize: segment.failedThisRound.length,
    failedThisRound: [],
    round: segment.round + 1,
  };
}

function resultOf(segment: Segment): SegmentResult {
  return {
    blockId: segment.blockId,
    firstTryPct: Math.round((segment.correctOnFirstTry / segment.itemIds.length) * 100),
    everMissed: segment.everMissed,
  };
}

export function answer(
  session: Session,
  correct: boolean,
  random: Random = Math.random,
): { session: Session; finished: SegmentResult | null } {
  const card = currentCard(session);
  if (!card) return { session, finished: null };

  let segment = recordAnswer(card.segment, card.itemId, correct);
  let finished: SegmentResult | null = null;
  const roundOver = segment.remaining.length === 0;
  if (roundOver && segment.failedThisRound.length > 0) {
    segment = startNextRound(segment, random);
  } else if (roundOver) {
    segment = { ...segment, done: true };
    finished = resultOf(segment);
  }

  return {
    session: {
      ...session,
      segments: session.segments.map((s, i) => (i === card.segmentIndex ? segment : s)),
      currentSegmentIndex: card.segmentIndex + (segment.done ? 1 : 0),
      answeredCount: session.answeredCount + 1,
      results: finished ? [...session.results, finished] : session.results,
    },
    finished,
  };
}

export function roundProgress(segment: Segment): { shown: number; total: number } {
  return { shown: segment.roundSize - segment.remaining.length, total: segment.roundSize };
}

export function isPreviousStep(previous: Session | null, current: Session): previous is Session {
  return (
    previous !== null &&
    previous.id === current.id &&
    previous.answeredCount === current.answeredCount - 1
  );
}

export interface RoundTally {
  known: number;
  missed: number;
}

export function roundTally(segment: Segment): RoundTally {
  const { shown } = roundProgress(segment);
  const missed = segment.failedThisRound.length;
  return { known: shown - missed, missed };
}

function stableHash(text: string, seed: number): number {
  let hash = seed;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return hash;
}

export function pickSide(direction: SessionDirection, itemId: string, round: number): Side {
  if (direction !== 'mixed') return direction;
  return stableHash(itemId, round) % 2 === 0 ? 'forward' : 'backward';
}
