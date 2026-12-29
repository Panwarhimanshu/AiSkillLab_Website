import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pencil } from '@/components/art/Pencil';
import { REDUCED_MOTION, useMediaQuery } from '@/lib/use-media-query';
import { startTransition } from './controller';
import { SettledContext } from './settled';

/**
 * Joins the hero to the featured courses. The hero's own pencil travels down
 * with the scroll and underlines the next heading. Scrolling stays native.
 *
 * With reduced motion nothing here runs: the hero keeps its pencil and both
 * lines are already drawn.
 */
export function HeroTransition({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pencil = useRef<SVGSVGElement>(null);
  const reduced = useMediaQuery(REDUCED_MOTION);
  const [settled, setSettled] = useState(true);

  useEffect(() => {
    if (reduced || !root.current || !pencil.current) return;
    return startTransition(root.current, pencil.current, setSettled);
  }, [reduced]);

  return (
    <SettledContext value={settled}>
      <div ref={root} className="relative">
        {children}
        {/* Clipped sideways only, so leaving the screen adds no scrollbar. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 overflow-x-clip"
        >
          <svg
            ref={pencil}
            data-traveller
            viewBox="-10 -30 222 60"
            className="invisible absolute top-0 left-0 overflow-visible"
          >
            <Pencil />
          </svg>
        </div>
      </div>
    </SettledContext>
  );
}
