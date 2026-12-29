/** Pure maths for the scroll transition. Every value follows from progress. */

export type Point = { x: number; y: number };
/** Pairs of progress and value, in order. */
export type Keys = readonly (readonly [at: number, value: number])[];

export const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/** 0 before `from`, 1 after `to`, straight in between. */
export const ramp = (progress: number, from: number, to: number) =>
  clamp((progress - from) / (to - from));

/** How far the pencil trails the scroll. Larger is slower and softer. */
const TRAIL_MS = 180;
/** However fast the scroll, the whole journey takes at least this long. */
const JOURNEY_MS = 1400;

/** The pencil's next position, on its way to where the scroll is. */
export function trail(from: number, to: number, elapsed: number) {
  const gap = to - from;
  if (Math.abs(gap) < 0.001) return to;
  const step = Math.abs(gap) * (1 - Math.exp(-elapsed / TRAIL_MS));
  return from + Math.sign(gap) * Math.min(step, elapsed / JOURNEY_MS);
}

/** Starts and ends gently. */
export const ease = (value: number) => value * value * (3 - 2 * value);

/** Moves gently from one key to the next. */
export function follow(keys: Keys, progress: number) {
  const next = keys.findIndex(([at]) => at >= progress);
  if (next === 0) return keys[0]![1];
  if (next < 0) return keys.at(-1)![1];
  const [from, a] = keys[next - 1]!;
  const [to, b] = keys[next]!;
  return a + (b - a) * ease(ramp(progress, from, to));
}

/**
 * When each part happens. `travel` ends where the new line begins, `draw` is
 * the pencil writing it, and the pencil settles after that. Angles are for the
 * pencil body: 0 points right, -90 straight up, positive below the line, so
 * the hand never hides the words while it writes.
 */
export type Plan = {
  lift: number;
  travel: number;
  draw: number;
  angles: Keys;
  heading: readonly [number, number];
  art: readonly [number, number];
};

/** Large screens: the pencil goes down the lane beside the words. */
export const wide: Plan = {
  lift: 0.12,
  travel: 0.74,
  draw: 0.91,
  // The turns in between depend on the route. See gapRoute.
  angles: [
    [0, -40],
    [0.12, -26],
    [0.74, 20],
    [0.91, 26],
    [1, -40],
  ],
  heading: [0.36, 0.56],
  art: [0.56, 0.9],
};

/**
 * Stacked: the pencil slips off the right edge beside "By doing." and comes
 * back under the next heading, so it never passes over the icons.
 */
export const stacked: Plan = {
  lift: 0.03,
  travel: 0.8,
  draw: 0.94,
  angles: [
    [0, -40],
    [0.03, -28],
    [0.14, -18],
    [0.6, 6],
    [0.8, 18],
    [0.94, 26],
    [1, -40],
  ],
  heading: [0.4, 0.58],
  art: [0.54, 0.88],
};

/** The pencil is out of sight between these two moments. */
export const AWAY = { from: 0.15, to: 0.64 };

/** How far the pencil rises off the paper before it sets out. */
export const LIFT: Point = { x: 22, y: -12 };

const at = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/**
 * Down the gap at `x`, over the edge of the next section, round the right end
 * of the heading and in underneath, so it never crosses the words. Each leg
 * comes with the pencil's angle when it is finished.
 */
export function gapRoute(
  from: Point,
  to: Point,
  x: number,
  edge: number,
  heading: { right: number; middle: number },
): readonly (readonly [leg: string, angle: number])[] {
  const drop = edge - from.y;
  const start = { x, y: from.y + drop * 0.3 };
  const low = { x, y: edge - drop * 0.14 };
  const side = { x: heading.right + 74, y: heading.middle - 6 };
  const leg = (a: Point, b: Point, c: Point, d: Point) =>
    `M${at(a)} C${at(b)} ${at(c)} ${at(d)}`;
  return [
    [
      leg(
        from,
        { x: from.x + (x - from.x) * 0.55, y: from.y - 16 },
        { x, y: from.y - 6 },
        start,
      ),
      -92,
    ],
    [
      leg(
        start,
        { x, y: start.y + (low.y - start.y) * 0.35 },
        { x, y: start.y + (low.y - start.y) * 0.65 },
        low,
      ),
      -100,
    ],
    [leg(low, { x, y: edge + 26 }, { x: side.x, y: edge - 14 }, side), -84],
    [
      leg(
        side,
        { x: side.x, y: to.y + 62 },
        { x: to.x + 110, y: to.y + 74 },
        to,
      ),
      20,
    ],
  ];
}

/** Off the right edge, and back in below the words of the heading. */
export const edgeRoutes = (from: Point, to: Point, outside: number) => ({
  leave: `M${at(from)} C${at({ x: from.x + 50, y: from.y - 26 })} ${at({ x: outside - 40, y: from.y - 6 })} ${at({ x: outside, y: from.y + 24 })}`,
  arrive: `M${at({ x: outside, y: to.y + 64 })} C${at({ x: outside - 90, y: to.y + 34 })} ${at({ x: to.x + 50, y: to.y + 40 })} ${at(to)}`,
});

/** Nearest the middle first. `away` counts courses from the centre. */
export function artReveal(plan: Plan, progress: number, away: number) {
  const [from, to] = plan.art;
  const span = (to - from) * 0.56;
  const start = from + ((to - from - span) * Math.min(away, 2)) / 2;
  return ease(ramp(progress, start, start + span));
}
