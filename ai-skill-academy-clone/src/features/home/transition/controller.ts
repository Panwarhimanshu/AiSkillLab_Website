import { awayFromCentre } from '../use-carousel';
import {
  artReveal,
  AWAY,
  ease,
  edgeRoutes,
  follow,
  gapRoute,
  LIFT,
  ramp,
  stacked,
  trail,
  wide,
  type Plan,
  type Point,
} from './timeline';

/** Matches the breakpoint where the icons move to the sides of the headline. */
const WIDE = '(width >= 64rem)';
/** Pencil size relative to the line it draws, as in the hero artwork. */
const PENCIL_SCALE = 0.62;
/** Where the pencil's tip sits in its own box. */
const TIP = { x: 10, y: 30, width: 222 };

/**
 * How far each part of the hero lags behind the scroll. The campus is furthest
 * away, so it lags most and sinks behind the next section.
 */
const LAG = { headline: 0.08, support: 0.11, tools: 0.18, campus: 0.34 };
const OUTGOING_SCALE = 0.03;

const makePath = (d: string) => {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  return {
    length,
    at: (part: number): Point => path.getPointAtLength(length * part),
  };
};

type Geometry = {
  plan: Plan;
  isWide: boolean;
  /** Scroll position where the transition is complete. */
  end: number;
  rest: Point;
  /** Width of the pencil in the hero, and how much it changes by the end. */
  width: number;
  growth: number;
  route: (progress: number) => Point;
  angle: (progress: number) => number;
  line: (part: number) => Point;
  /** Things already on screen before any scrolling are never hidden. */
  headingShown: boolean;
  artShown: boolean;
};

/**
 * Drives the transition from the scroll position alone, writing straight to
 * the elements, at most once per frame. The scenery moves with the scroll. The
 * pencil and its line follow a little behind, at an unhurried pace. React only hears when the courses have
 * finished arriving. Returns the clean-up.
 */
export function startTransition(
  root: HTMLElement,
  pencil: SVGSVGElement,
  onSettled: (settled: boolean) => void,
) {
  const find = <Type extends Element = HTMLElement>(name: string) => [
    ...root.querySelectorAll<Type>(`[data-scene="${name}"]`),
  ];
  const [grid] = find('grid');
  const [section] = find('section');
  const [heading] = find('heading');
  const [stage] = find('stage');
  const [shade] = find('shade');
  const [firstLine] = find<SVGSVGElement>('first-line');
  const [nextLine] = find<SVGSVGElement>('next-line');
  const probe = nextLine?.querySelector('path');
  if (
    !(grid && section && heading && stage && shade && firstLine && nextLine) ||
    typeof probe?.getTotalLength !== 'function'
  ) {
    return;
  }

  const parts = Object.entries(LAG).map(
    ([name, lag]) => [find(name), lag] as const,
  );
  const art = find('art');
  const moved = [grid, heading, ...parts.flatMap(([items]) => items)];
  const media = window.matchMedia(WIDE);
  /** Modest devices keep the pencil and skip the layered movement. */
  const layered = (navigator.hardwareConcurrency || 8) > 4;

  let geometry: Geometry | null = null;
  let shown = -1;
  /** Where the pencil is. Behind `shown` until it catches up. */
  let pencilAt = -1;
  let last: number | null = null;
  let settled: boolean | null = null;
  let frame = 0;

  /** Measures the page at rest, with every scroll effect lifted. */
  const measure = (): Geometry => {
    const before = moved.map((item) => item.style.transform);
    for (const item of moved) item.style.transform = '';

    const origin = root.getBoundingClientRect();
    const box = (element: Element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { x: left - origin.left, y: top - origin.top, width, height };
    };
    const first = box(firstLine);
    const next = box(nextLine);
    const firstScale = first.width / firstLine.viewBox.baseVal.width;
    const nextScale = next.width / nextLine.viewBox.baseVal.width;
    const edge = box(section).y;
    const isWide = media.matches;

    const ownLine = firstLine.querySelector('path')!;
    const tip = ownLine.getPointAtLength(ownLine.getTotalLength());
    const rest = {
      x: first.x + tip.x * firstScale,
      y: first.y + tip.y * firstScale,
    };
    const length = probe.getTotalLength();
    const line = (part: number): Point => {
      const point = probe.getPointAtLength(length * part);
      return {
        x: next.x + point.x * nextScale,
        y: next.y + point.y * nextScale,
      };
    };

    const plan = isWide ? wide : stacked;
    const lifted = { x: rest.x + LIFT.x, y: rest.y + LIFT.y };
    let route: Geometry['route'];
    let angle: Geometry['angle'] = (progress) => follow(plan.angles, progress);
    if (isWide) {
      const text = Math.max(
        // The pencil starts under the headline's first line, so that is no obstacle.
        ...[...find('headline'), ...find('support')].flatMap((item) =>
          [...item.children].slice(item.matches('h1') ? -1 : 0).map((child) => {
            // The text itself, not the full column it sits in.
            const range = document.createRange();
            range.selectNodeContents(child);
            return range.getBoundingClientRect().right - origin.left;
          }),
        ),
      );
      // The open lane between the words and the icons on their right.
      const icons = find('tool')
        .map((icon) => box(icon).x)
        .filter((x) => x > text);
      const gap = (text + Math.min(...icons, origin.width - 20)) / 2;
      const words = box(nextLine.parentElement!);
      const legs = gapRoute(lifted, line(0), gap, edge, {
        right: words.x + words.width,
        middle: words.y + words.height / 2,
      }).map(([d, turn]) => ({ ...makePath(d), turn }));
      const total = legs.reduce((sum, leg) => sum + leg.length, 0);
      // Leaves and arrives gently, at a steady pace in between.
      const paced = (progress: number) => {
        const part = ramp(progress, plan.lift, plan.travel);
        return ease(part) * 0.4 + part * 0.6;
      };
      route = (progress) => {
        let left = paced(progress) * total;
        for (const leg of legs) {
          if (left <= leg.length) return leg.at(left / leg.length);
          left -= leg.length;
        }
        return line(0);
      };
      const turns: [number, number][] = [[0, follow(plan.angles, plan.lift)]];
      let sum = 0;
      for (const leg of legs) {
        sum += leg.length;
        turns.push([sum / total, leg.turn]);
      }
      angle = (progress) =>
        progress > plan.lift && progress < plan.travel
          ? follow(turns, paced(progress))
          : follow(plan.angles, progress);
    } else {
      const outside = origin.width + 30;
      const { leave, arrive } = edgeRoutes(lifted, line(0), outside);
      const [out, back] = [makePath(leave).at, makePath(arrive).at];
      route = (progress) =>
        progress < AWAY.to
          ? out(ramp(progress, plan.lift, AWAY.from))
          : back(ease(ramp(progress, AWAY.to, plan.travel)));
    }

    // Where an anchor link to the section stops, so arriving is complete.
    const padding = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    const top = origin.top + window.scrollY;
    const onScreen = (element: Element) =>
      top + box(element).y < window.innerHeight - 40;

    const result: Geometry = {
      plan,
      isWide,
      end: Math.max(top + edge - (padding || 0) - 2, 1),
      rest,
      width: TIP.width * firstScale * PENCIL_SCALE,
      growth: nextScale / firstScale,
      route,
      angle,
      line,
      headingShown: onScreen(heading),
      artShown: onScreen(stage),
    };
    moved.forEach((item, index) => {
      item.style.transform = before[index]!;
    });
    return result;
  };

  const placePencil = (progress: number, geo: Geometry) => {
    const { plan, rest, line, route, width, growth } = geo;
    let tip: Point;
    if (progress < plan.lift) {
      const up = ease(ramp(progress, 0, plan.lift));
      tip = { x: rest.x + LIFT.x * up, y: rest.y + LIFT.y * up };
    } else if (progress < plan.travel) {
      tip = route(progress);
    } else {
      tip = line(ramp(progress, plan.travel, plan.draw));
      // A small hop as it turns to rest at the end of the line.
      const hop = Math.sin(Math.PI * ramp(progress, plan.draw, 1));
      tip = { x: tip.x + hop * 6, y: tip.y - hop * 10 };
    }
    const unit = width / TIP.width;
    const size = 1 + (growth - 1) * ramp(progress, plan.lift, plan.travel);
    pencil.style.transform = `translate3d(${(tip.x - TIP.x * unit).toFixed(2)}px, ${(tip.y - TIP.y * unit).toFixed(2)}px, 0) rotate(${geo.angle(progress).toFixed(2)}deg) scale(${size.toFixed(4)})`;
    pencil.style.visibility =
      !geo.isWide && progress > AWAY.from && progress < AWAY.to
        ? 'hidden'
        : 'visible';
  };

  const draw = (progress: number, geo: Geometry) => {
    const { plan, isWide, end } = geo;
    const scrolled = progress * end;
    const moving = isWide && layered && progress > 0;

    // Stacked layouts move only the pencil and the arriving section.
    for (const [items, lag] of parts) {
      for (const item of items) {
        item.style.transform = moving
          ? `translate3d(0, ${(scrolled * lag).toFixed(2)}px, 0)`
          : '';
      }
    }
    const leaving = moving ? ease(ramp(progress, 0.35, 0.75)) : 0;
    grid.style.transform = leaving
      ? `scale(${(1 - OUTGOING_SCALE * leaving).toFixed(4)})`
      : '';
    shade.style.opacity = ramp(progress, 0.05, 0.4).toFixed(3);

    const title = geo.headingShown ? 1 : ease(ramp(progress, ...plan.heading));
    heading.style.opacity = title.toFixed(3);
    heading.style.transform =
      title < 1 ? `translate3d(0, ${((1 - title) * 36).toFixed(2)}px, 0)` : '';

    // Moved but never resized: resizing makes the browser repaint the artwork.
    for (const item of art) {
      const reveal = geo.artShown
        ? 1
        : artReveal(plan, progress, awayFromCentre(item.parentElement!));
      item.style.opacity = reveal < 1 ? reveal.toFixed(3) : '';
      item.style.transform =
        reveal < 1
          ? `translate3d(0, ${((1 - reveal) * 72).toFixed(2)}px, 0)`
          : '';
    }
  };

  const drawPencil = (progress: number, geo: Geometry) => {
    const drawn = ramp(progress, geo.plan.travel, geo.plan.draw);
    nextLine.style.visibility = drawn ? 'visible' : 'hidden';
    nextLine.style.strokeDashoffset = (1 - drawn).toFixed(4);
    placePencil(progress, geo);
    if (progress === 0) pencil.style.visibility = 'hidden';
  };

  const update = (now: number) => {
    frame = 0;
    // After a dropped frame the pencil carries on, rather than leaping ahead.
    const elapsed = Math.min(now - (last ?? now - 16), 20);
    last = null;
    // At the very top the page is exactly as designed, so measure it there.
    if (!geometry || (shown <= 0 && pencilAt <= 0)) {
      geometry = measure();
      pencil.style.width = `${geometry.width}px`;
    }
    const progress = ramp(window.scrollY, 0, geometry.end);
    if (progress !== shown || progress !== pencilAt) {
      // After measuring, the pencil starts from where it belongs.
      pencilAt = pencilAt < 0 ? progress : trail(pencilAt, progress, elapsed);
      root.toggleAttribute('data-travelling', progress > 0 || pencilAt > 0);
      drawPencil(pencilAt, geometry);
      if (pencilAt !== progress) {
        last = now;
        request();
      }
    }
    if (progress === shown) return;
    shown = progress;
    draw(progress, geometry);

    const arrived = geometry.artShown || progress >= geometry.plan.art[1];
    if (arrived !== settled) {
      settled = arrived;
      onSettled(arrived);
    }
  };
  const request = () => {
    frame ||= requestAnimationFrame(update);
  };
  const remeasure = () => {
    geometry = null;
    shown = -1;
    pencilAt = -1;
    request();
  };

  const observer = new ResizeObserver(remeasure);
  observer.observe(root);
  observer.observe(heading);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', remeasure);
  let stopped = false;
  void document.fonts?.ready.then(() => {
    if (!stopped) remeasure();
  });
  // The hero slides in on load, so measure again once it has landed.
  const landed = ({ animationName }: AnimationEvent) => {
    if (animationName.startsWith('rise')) remeasure();
  };
  root.addEventListener('animationend', landed);
  request();

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('scroll', request);
    window.removeEventListener('resize', remeasure);
    root.removeEventListener('animationend', landed);
    root.removeAttribute('data-travelling');
    // Leaves the finished page: everything shown, both lines drawn.
    for (const item of [...moved, ...art, shade, nextLine, pencil]) {
      item.removeAttribute('style');
    }
    onSettled(true);
  };
}
