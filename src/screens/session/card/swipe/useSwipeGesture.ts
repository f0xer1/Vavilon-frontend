import { type PointerEvent, useRef, useState } from 'react';
import type { AnswerDirection } from '../deck/answerDirection';
import { releasedSwipe, releaseVelocity, swipeProgress, TAP_SLOP_PX } from './swipeGesture';

interface Drag {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  width: number;
  axis: 'x' | 'y' | null;
}

interface SwipeGestureOptions {
  enabled: boolean;
  onTap?: () => void;
  onSwipe: (direction: AnswerDirection) => void;
}

const isInteractive = (target: EventTarget) =>
  target instanceof Element && target.closest('button, a, input, textarea') !== null;

export function useSwipeGesture({ enabled, onTap, onSwipe }: SwipeGestureOptions) {
  const drag = useRef<Drag | null>(null);
  const [offset, setOffset] = useState(0);
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);

  const release = () => {
    drag.current = null;
    setDragging(false);
    setOffset(0);
  };

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!enabled || !event.isPrimary || event.button !== 0 || isInteractive(event.target)) return;
      drag.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        velocity: 0,
        width: event.currentTarget.offsetWidth,
        axis: null,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },

    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = drag.current;
      if (!current || event.pointerId !== current.pointerId) return;
      const dx = event.clientX - current.startX;
      const dy = event.clientY - current.startY;
      if (current.axis === null) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < TAP_SLOP_PX) return;
        current.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        if (current.axis === 'x') {
          setWidth(current.width);
          setDragging(true);
        }
      }
      if (current.axis !== 'x') return;
      const elapsed = event.timeStamp - current.lastTime;
      if (elapsed > 0) current.velocity = (event.clientX - current.lastX) / elapsed;
      current.lastX = event.clientX;
      current.lastTime = event.timeStamp;
      setOffset(dx);
    },

    onPointerUp(event: PointerEvent<HTMLElement>) {
      const current = drag.current;
      if (!current || event.pointerId !== current.pointerId) return;
      const velocity = releaseVelocity(current.velocity, event.timeStamp - current.lastTime);
      const direction =
        current.axis === 'x'
          ? releasedSwipe(event.clientX - current.startX, velocity, current.width)
          : null;
      if (direction) {
        drag.current = null;
        setDragging(false);
        onSwipe(direction);
        return;
      }
      release();
      if (current.axis === null) onTap?.();
    },

    onPointerCancel: release,
  };

  return { offset, progress: swipeProgress(offset, width), dragging, handlers };
}
