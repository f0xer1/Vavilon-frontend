import { describe, expect, it } from 'vitest';
import {
  answer,
  createSession,
  currentCard,
  isFinished,
  isPreviousStep,
  pickSide,
  roundProgress,
  roundTally,
  type Segment,
  type SegmentResult,
  type Session,
  shuffle,
} from './session';

const keepOrder = () => 0.999999;

function makeSession(segments: { blockId: string | null; itemIds: string[] }[]): Session {
  return createSession(
    {
      id: 's1',
      kind: 'blocks',
      day: '2026-10-09',
      mode: 'flip',
      direction: 'forward',
      segments,
    },
    keepOrder,
  );
}

function play(session: Session, wrongAnswers: Record<string, number> = {}) {
  const seen: string[] = [];
  const finished: SegmentResult[] = [];
  const timesSeen: Record<string, number> = {};
  let state = session;
  while (!isFinished(state)) {
    const card = currentCard(state);
    if (!card) throw new Error('no card');
    seen.push(card.itemId);
    const attempt = timesSeen[card.itemId] ?? 0;
    timesSeen[card.itemId] = attempt + 1;
    const correct = attempt >= (wrongAnswers[card.itemId] ?? 0);
    const result = answer(state, correct, keepOrder);
    state = result.session;
    if (result.finished) finished.push(result.finished);
  }
  return { seen, finished, session: state };
}

const firstSegment = (session: Session) => session.segments[0] as Segment;

describe('shuffle', () => {
  it('keeps all elements', () => {
    expect(shuffle([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not mutate the input', () => {
    const input = [1, 2, 3];
    shuffle(input);
    expect(input).toEqual([1, 2, 3]);
  });
});

describe('session engine', () => {
  it('finishes a block when everything is right on the first try', () => {
    const { seen, finished } = play(makeSession([{ blockId: 'b1', itemIds: ['a', 'b', 'c'] }]));
    expect(seen).toEqual(['a', 'b', 'c']);
    expect(finished).toEqual([{ blockId: 'b1', firstTryPct: 100, everMissed: [] }]);
  });

  it('loops wrong items until all are correct', () => {
    const { seen, finished } = play(
      makeSession([{ blockId: 'b1', itemIds: ['a', 'b', 'c', 'd'] }]),
      { b: 2, d: 1 },
    );
    expect(seen).toEqual(['a', 'b', 'c', 'd', 'b', 'd', 'b']);
    expect(finished).toEqual([{ blockId: 'b1', firstTryPct: 50, everMissed: ['b', 'd'] }]);
  });

  it('runs blocks one after another and reports each', () => {
    const { finished, session } = play(
      makeSession([
        { blockId: 'b1', itemIds: ['a', 'b'] },
        { blockId: 'b2', itemIds: ['c'] },
      ]),
      { a: 1 },
    );
    expect(finished.map((f) => f.blockId)).toEqual(['b1', 'b2']);
    expect(finished[0]?.firstTryPct).toBe(50);
    expect(session.results).toHaveLength(2);
    expect(session.currentSegmentIndex).toBe(2);
    expect(session.answeredCount).toBe(4);
  });

  it('skips empty segments', () => {
    const session = makeSession([
      { blockId: 'empty', itemIds: [] },
      { blockId: 'b1', itemIds: ['a'] },
    ]);
    expect(session.segments).toHaveLength(1);
    expect(currentCard(session)?.itemId).toBe('a');
  });

  it('a session without items is finished immediately', () => {
    expect(isFinished(makeSession([]))).toBe(true);
    expect(currentCard(makeSession([]))).toBeNull();
  });

  it('is immutable', () => {
    const session = makeSession([{ blockId: 'b1', itemIds: ['a', 'b'] }]);
    answer(session, false, keepOrder);
    expect(firstSegment(session).remaining).toEqual(['a', 'b']);
    expect(session.answeredCount).toBe(0);
  });

  it('supports reminder segments without a block', () => {
    const { finished } = play(makeSession([{ blockId: null, itemIds: ['x'] }]));
    expect(finished[0]?.blockId).toBeNull();
  });
});

describe('roundProgress', () => {
  it('counts shown items within the current round', () => {
    let session = makeSession([{ blockId: 'b1', itemIds: ['a', 'b', 'c'] }]);
    session = answer(session, false, keepOrder).session;
    expect(roundProgress(firstSegment(session))).toEqual({ shown: 1, total: 3 });
    session = answer(session, true, keepOrder).session;
    session = answer(session, true, keepOrder).session;
    expect(firstSegment(session).round).toBe(2);
    expect(roundProgress(firstSegment(session))).toEqual({ shown: 0, total: 1 });
  });
});

describe('isPreviousStep', () => {
  it('accepts only the state right before the last answer of the same session', () => {
    const start = makeSession([{ blockId: 'b1', itemIds: ['a', 'b', 'c'] }]);
    const afterOne = answer(start, true, keepOrder).session;
    const afterTwo = answer(afterOne, true, keepOrder).session;
    expect(isPreviousStep(afterOne, afterTwo)).toBe(true);
    expect(isPreviousStep(start, afterTwo)).toBe(false);
    expect(isPreviousStep(null, afterTwo)).toBe(false);
    expect(isPreviousStep({ ...afterOne, id: 'other' }, afterTwo)).toBe(false);
  });
});

describe('roundTally', () => {
  it('counts known and missed answers of the current round', () => {
    let session = makeSession([{ blockId: 'b1', itemIds: ['a', 'b', 'c'] }]);
    expect(roundTally(firstSegment(session))).toEqual({ known: 0, missed: 0 });
    session = answer(session, false, keepOrder).session;
    session = answer(session, true, keepOrder).session;
    expect(roundTally(firstSegment(session))).toEqual({ known: 1, missed: 1 });
    session = answer(session, true, keepOrder).session;
    expect(roundTally(firstSegment(session))).toEqual({ known: 0, missed: 0 });
  });
});

describe('pickSide', () => {
  it('returns the fixed direction', () => {
    expect(pickSide('forward', 'a', 1)).toBe('forward');
    expect(pickSide('backward', 'a', 1)).toBe('backward');
  });

  it('is stable for mixed and uses both sides', () => {
    expect(pickSide('mixed', 'abc', 1)).toBe(pickSide('mixed', 'abc', 1));
    const sides = new Set(Array.from({ length: 20 }, (_, i) => pickSide('mixed', `item-${i}`, 1)));
    expect(sides.size).toBe(2);
  });
});
