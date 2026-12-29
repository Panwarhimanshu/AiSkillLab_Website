import { Pause, Play } from 'lucide-react';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CourseObject } from '@/components/art/CourseObject';
import { Scene } from '@/components/art/Scene';
import { copy } from '@/copy';
import type { ToolId } from '@/features/playground/tools';
import { useInView } from '@/lib/use-in-view';
import { REDUCED_MOTION, useMediaQuery } from '@/lib/use-media-query';
import { cn } from '@/lib/utils';

type Spot = {
  id: ToolId;
  /** Size and place. On phones the icons sit in two loose rows. */
  className: string;
  /** Pixels of movement with the pointer. Nearer icons move more. */
  depth: number;
  /** Idle movement: height in pixels, seconds one way, and head start. */
  rise: number;
  pace: number;
  phase: number;
};

const left: Spot[] = [
  {
    id: 'chatgpt-fundamentals',
    className:
      'size-16 sm:size-[4.5rem] lg:-top-[7%] lg:left-[4%] lg:size-[clamp(5.5rem,8.75vw,8.25rem)]',
    depth: -9,
    rise: 8,
    pace: 3.4,
    phase: -1.2,
  },
  {
    id: 'google-sheets',
    className:
      'mt-3 size-[3.75rem] sm:size-[4.125rem] lg:top-[33%] lg:left-[13%] lg:mt-0 lg:size-[clamp(5.125rem,7.6vw,7.125rem)]',
    depth: -14,
    rise: 6,
    pace: 2.9,
    phase: -2.1,
  },
  {
    id: 'gmail',
    className:
      'size-14 sm:size-16 lg:top-[70%] lg:left-[3%] lg:size-[clamp(5rem,6.75vw,6.25rem)]',
    depth: -6,
    rise: 7,
    pace: 3.8,
    phase: -0.4,
  },
];
const right: Spot[] = [
  {
    id: 'canva',
    className:
      'size-[3.875rem] sm:size-[4.375rem] lg:-top-[9%] lg:right-[3%] lg:size-[clamp(5.375rem,8vw,7.625rem)]',
    depth: 12,
    rise: 7,
    pace: 3.1,
    phase: -2.6,
  },
  {
    id: 'linkedin',
    className:
      'mt-3 size-14 sm:size-16 lg:top-[31%] lg:right-[12%] lg:mt-0 lg:size-[clamp(5rem,7vw,6.5rem)]',
    depth: 7,
    rise: 5,
    pace: 3.6,
    phase: -1.7,
  },
  {
    id: 'google-forms',
    className:
      'size-[3.875rem] sm:size-[4.375rem] lg:top-[67%] lg:right-[2%] lg:size-[clamp(5.125rem,7.75vw,7.375rem)]',
    depth: 15,
    rise: 8,
    pace: 2.7,
    phase: -0.9,
  },
];

/** A tool to press. It opens onboarding with that tool already chosen. */
function FloatingToolIcon({ id, className, depth, rise, pace, phase }: Spot) {
  const { name } = copy.playground.tools[id];
  return (
    <li data-scene="tool" className={cn('lg:absolute', className)}>
      <Link
        to={`/onboarding?tool=${id}`}
        aria-label={copy.hero.tryTool(name)}
        style={
          {
            '--depth': depth,
            '--rise': `${rise}px`,
            '--pace': `${pace}s`,
            '--phase': `${phase}s`,
          } as CSSProperties
        }
        className="tool-icon icon-lift relative block size-full rounded-xl hover:z-10 focus-visible:z-10"
      >
        <span className="tool-drift block size-full">
          <span className="tool-float block size-full">
            <CourseObject id={id} />
          </span>
        </span>
        <span
          aria-hidden
          className="tool-tip centre-text pointer-events-none absolute top-full left-1/2 mt-1 rounded-full bg-foreground px-3.5 py-0.5 text-ui whitespace-nowrap text-white [translate:-50%_0]"
        >
          {name}
        </span>
      </Link>
    </li>
  );
}

const Group = ({ label, spots }: { label: string; spots: Spot[] }) => (
  <ul
    data-scene="tools"
    aria-label={label}
    className="enter-demo flex items-start justify-center gap-6 sm:gap-10 lg:pointer-events-none lg:absolute lg:inset-0 lg:block [&>li]:pointer-events-auto"
  >
    {spots.map((spot) => (
      <FloatingToolIcon key={spot.id} {...spot} />
    ))}
  </ul>
);

/** The headline in the middle, with the six tools floating around it. */
export function HeroToolComposition({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const visible = useInView(root, { live: true });
  const reduced = useMediaQuery(REDUCED_MOTION);
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;

  return (
    <div
      ref={root}
      data-resting={paused || !visible || undefined}
      className="relative"
    >
      <Scene className="flex flex-col gap-7 lg:block">
        <Group label={copy.hero.tools} spots={left} />
        <div className="pointer-events-none relative z-10 text-center [&_a]:pointer-events-auto">
          {children}
        </div>
        <Group label={copy.hero.tools} spots={right} />
      </Scene>
      {!reduced && (
        // Moves with the words above it while the page scrolls.
        <div
          data-scene="support"
          className="absolute -bottom-14 left-1/2 -ml-[1.375rem]"
        >
          <button
            type="button"
            aria-label={paused ? copy.hero.play : copy.hero.pause}
            onClick={() => setPaused(!paused)}
            className="pressable grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Icon aria-hidden className="size-4" fill="currentColor" />
          </button>
        </div>
      )}
    </div>
  );
}
