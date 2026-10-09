export type SwipeDirection = 'left' | 'right';

export const TAP_SLOP_PX = 8;

const COMMIT_DISTANCE_RATIO = 0.35;
const FLICK_MIN_DISTANCE_PX = 30;
const FLICK_MIN_VELOCITY = 0.5;
const VELOCITY_TTL_MS = 100;

export const isKnown = (direction: SwipeDirection) => direction === 'right';

export const directionOf = (known: boolean): SwipeDirection => (known ? 'right' : 'left');

export function releasedSwipe(
  offset: number,
  velocity: number,
  width: number,
): SwipeDirection | null {
  const far = Math.abs(offset) >= width * COMMIT_DISTANCE_RATIO;
  const flicked =
    Math.abs(offset) >= FLICK_MIN_DISTANCE_PX &&
    Math.abs(velocity) >= FLICK_MIN_VELOCITY &&
    Math.sign(velocity) === Math.sign(offset);
  if (!far && !flicked) return null;
  return offset > 0 ? 'right' : 'left';
}

export function releaseVelocity(lastVelocity: number, msSinceLastMove: number): number {
  return msSinceLastMove > VELOCITY_TTL_MS ? 0 : lastVelocity;
}

export function swipeProgress(offset: number, width: number): number {
  if (width <= 0) return 0;
  const progress = offset / (width * COMMIT_DISTANCE_RATIO);
  return Math.max(-1, Math.min(1, progress));
}
