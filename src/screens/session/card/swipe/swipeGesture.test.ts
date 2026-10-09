import { describe, expect, it } from 'vitest';
import {
  directionOf,
  isKnown,
  releasedSwipe,
  releaseVelocity,
  swipeProgress,
} from './swipeGesture';

const width = 300;

describe('releasedSwipe', () => {
  it('commits a swipe dragged far enough', () => {
    expect(releasedSwipe(120, 0, width)).toBe('right');
    expect(releasedSwipe(-120, 0, width)).toBe('left');
  });

  it('springs back from a short slow drag', () => {
    expect(releasedSwipe(60, 0.1, width)).toBeNull();
    expect(releasedSwipe(-60, -0.1, width)).toBeNull();
  });

  it('commits a short fast flick in the same direction', () => {
    expect(releasedSwipe(40, 0.8, width)).toBe('right');
    expect(releasedSwipe(-40, -0.8, width)).toBe('left');
  });

  it('ignores a flick that reverses the drag or barely moves', () => {
    expect(releasedSwipe(60, -0.8, width)).toBeNull();
    expect(releasedSwipe(10, 2, width)).toBeNull();
  });
});

describe('releaseVelocity', () => {
  it('forgets the speed when the finger stopped before release', () => {
    expect(releaseVelocity(0.9, 16)).toBe(0.9);
    expect(releaseVelocity(0.9, 250)).toBe(0);
  });
});

describe('swipeProgress', () => {
  it('reaches ±1 at the commit distance and stays clamped', () => {
    expect(swipeProgress(0, width)).toBe(0);
    expect(swipeProgress(105, width)).toBeCloseTo(1);
    expect(swipeProgress(-52.5, width)).toBeCloseTo(-0.5);
    expect(swipeProgress(400, width)).toBe(1);
    expect(swipeProgress(50, 0)).toBe(0);
  });
});

describe('directions', () => {
  it('maps right to known and left to missed', () => {
    expect(isKnown('right')).toBe(true);
    expect(isKnown('left')).toBe(false);
    expect(directionOf(true)).toBe('right');
    expect(directionOf(false)).toBe('left');
  });
});
