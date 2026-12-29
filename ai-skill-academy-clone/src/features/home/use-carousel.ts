import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { REDUCED_MOTION, useMediaQuery } from '@/lib/use-media-query';

/** Time for one course to glide into the next one's place. */
const GLIDE_MS = 3000;
/** How quickly a move by hand settles. Smaller is faster. */
const SETTLE_MS = 160;
const DRAG_START_PX = 7;
const FLICK_PX_PER_MS = 0.45;

/** Distances between neighbours, as shares of an item's width. */
const NEAR = 0.78;
const FAR = 0.64;

const wrap = (value: number, count: number) =>
  ((value % count) + count) % count;

/** Signed distance from the centre, taking the shorter way round. */
export const offsetFrom = (index: number, centre: number, count: number) =>
  wrap(index - centre + count / 2, count) - count / 2;

/** Eases in and out, so sizes change without a jolt at the centre. */
const ease = (value: number) => value * value * (3 - 2 * value);

/** How an item looks at any distance from the centre, whole or not. */
export function place(offset: number) {
  const away = Math.abs(offset);
  const near = Math.min(away, 1);
  const far = Math.max(away - 1, 0);
  const x = Math.sign(offset) * (near * NEAR + far * FAR) * 100;
  const scale = 1 - ease(near) * 0.3 - ease(Math.min(far, 1)) * 0.18;
  const turn = -Math.sign(offset) * near * 16;
  const opacity = 1 - Math.min(far, 1) * 0.1 - Math.max(away - 2, 0);
  return {
    transform: `translateX(${x.toFixed(3)}%) scale(${scale.toFixed(4)}) rotateY(${turn.toFixed(2)}deg)`,
    // Items are invisible at the far ends, where they change sides.
    opacity: Math.max(opacity, 0).toFixed(3),
    zIndex: String(10 - Math.round(away)),
    pointerEvents: away > 2.4 ? ('none' as const) : ('auto' as const),
  };
}

/** Whole courses between an item and the centre, as last placed. */
export const awayFromCentre = (item: HTMLElement) =>
  10 - Number(item.style.zIndex);

/**
 * Glides sideways without stopping, round and round, until Pause. Moving by
 * hand hurries it along and the glide carries on from there. It waits while an
 * item is held, and while `blocked`, such as by a dialog.
 *
 * Positions are written straight to the stage's children on every frame. React
 * only renders when a different course reaches the centre.
 */
export function useCarousel(
  stage: RefObject<HTMLElement | null>,
  count: number,
  blocked: boolean,
) {
  const reduced = useMediaQuery(REDUCED_MOTION);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const position = useRef(0);
  /** Where a move by hand is heading. Null while simply gliding. */
  const target = useRef<number | null>(null);
  const start = useRef<{
    x: number;
    y: number;
    time: number;
    position: number;
  } | null>(null);
  const dragged = useRef(false);

  const playing = !paused && !reduced;

  const moveTo = (value: number) => {
    position.current = value;
    [...(stage.current?.children ?? [])].forEach((item, index) => {
      if (item instanceof HTMLElement) {
        Object.assign(item.style, place(offsetFrom(index, value, count)));
      }
    });
    setActive(wrap(Math.round(value), count));
  };
  const latestMoveTo = useRef(moveTo);
  useEffect(() => {
    latestMoveTo.current = moveTo;
  });

  useEffect(() => {
    if (blocked || held) return;
    let last: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      // A long gap, such as after switching tabs, must not cause a leap.
      const elapsed = Math.min(now - (last ?? now), 50);
      last = now;
      const from = position.current;

      if (target.current !== null) {
        const gap = target.current - from;
        // Hand over to the glide once settling would be slower than it.
        const near = playing && gap > 0 ? SETTLE_MS / GLIDE_MS : 0.002;
        if (reduced || Math.abs(gap) <= near) {
          latestMoveTo.current(playing ? from : target.current);
          target.current = null;
        } else {
          latestMoveTo.current(
            from + gap * (1 - Math.exp(-elapsed / SETTLE_MS)),
          );
        }
      } else if (playing) {
        latestMoveTo.current(from + elapsed / GLIDE_MS);
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [blocked, held, playing, reduced]);

  const move = (by: number) => {
    target.current = Math.round(target.current ?? position.current) + by;
  };

  const release = () => {
    start.current = null;
    if (!playing) target.current ??= Math.round(position.current);
    setHeld(false);
  };

  const endDrag = (event: PointerEvent<HTMLElement>) => {
    const from = start.current;
    release();
    if (!from || !dragged.current) return;
    const distance = event.clientX - from.x;
    const speed = Math.abs(distance) / Math.max(event.timeStamp - from.time, 1);
    const nearest = Math.round(position.current);
    const unmoved = nearest === Math.round(from.position);
    target.current =
      unmoved && speed > FLICK_PX_PER_MS
        ? nearest - Math.sign(distance)
        : nearest;
  };

  return {
    active,
    playing,
    reduced,
    move,
    /** Brings one item to the centre, the shorter way round. */
    show: (index: number) => {
      const nearest = Math.round(position.current);
      target.current = nearest + offsetFrom(index, nearest, count);
    },
    toggle: () => {
      // Pausing between two courses settles on the nearer one.
      if (playing) target.current = Math.round(position.current);
      setPaused(playing);
    },
    stageProps: {
      // Leaving ends a press that never became a drag. A drag is captured.
      onPointerLeave: release,
      onPointerCancel: release,
      onPointerUp: endDrag,
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0) return;
        dragged.current = false;
        target.current = null;
        setHeld(true);
        start.current = {
          x: event.clientX,
          y: event.clientY,
          time: event.timeStamp,
          position: position.current,
        };
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const from = start.current;
        if (!from) return;
        const x = event.clientX - from.x;
        const y = event.clientY - from.y;
        if (!dragged.current) {
          if (Math.abs(x) < DRAG_START_PX || Math.abs(x) < Math.abs(y)) return;
          dragged.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        const item = event.currentTarget.firstElementChild as HTMLElement;
        moveTo(from.position - x / (item.offsetWidth * NEAR));
      },
      // The click that follows a drag must not open or move anything.
      onClickCapture: (event: MouseEvent) => {
        if (!dragged.current) return;
        dragged.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
