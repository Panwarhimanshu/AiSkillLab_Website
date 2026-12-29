import { useEffect, useRef, useState } from 'react';
import { BudgetScene } from '@/components/art/journey';
import { Scene } from '@/components/art/Scene';
import { copy } from '@/copy';
import { REDUCED_MOTION, useMediaQuery } from '@/lib/use-media-query';
import { cn } from '@/lib/utils';

const { steps, title, label } = copy.journey;

/** Wide and tall enough to pin the picture beside the stages. */
const PINNED = '(min-width: 64rem) and (min-height: 40rem)';

export function Journey() {
  const pinned = useMediaQuery(PINNED);
  return (
    <section
      aria-labelledby="journey-title"
      className="mt-20 bg-accent lg:mt-28"
    >
      {pinned ? <PinnedJourney /> : <StackedJourney />}
    </section>
  );
}

function Title({ className }: { className?: string }) {
  return (
    <h2 id="journey-title" className={cn('text-section', className)}>
      {title}
    </h2>
  );
}

/**
 * The page scrolls normally past a tall block while the picture stays put.
 * Whichever quarter of the block is mid-screen sets the stage.
 */
function PinnedJourney() {
  const [active, setActive] = useState(0);
  const markers = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useMediaQuery(REDUCED_MOTION);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find(({ isIntersecting }) => isIntersecting);
        if (entry) setActive(markers.current.indexOf(entry.target as never));
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const marker of markers.current) if (marker) observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  const show = (index: number) => {
    setActive(index);
    markers.current[index]?.scrollIntoView({
      block: 'center',
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="relative h-[300svh]">
      <div aria-hidden className="absolute inset-0 grid grid-rows-4">
        {steps.map((step, index) => (
          <div
            key={step.title}
            ref={(element) => {
              markers.current[index] = element;
            }}
          />
        ))}
      </div>
      <div className="sticky top-0 mx-auto grid h-svh max-w-[80.5rem] grid-cols-[1fr_1.35fr] items-center gap-12 px-6 pt-20">
        <div>
          <Title className="text-[clamp(3.25rem,5.2vw,4.75rem)]" />
          <ol aria-label={label} className="mt-8 grid gap-1">
            {steps.map((step, index) => {
              const isActive = index === active;
              return (
                <li key={step.title}>
                  <button
                    type="button"
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => show(index)}
                    className="group flex w-full gap-5 py-2.5 text-left"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'w-1 shrink-0 rounded-full transition-colors duration-(--duration-content)',
                        isActive ? 'bg-primary' : 'bg-[#c9dafc]',
                      )}
                    />
                    <span>
                      <span
                        className={cn(
                          'text-title block text-2xl transition-colors duration-(--duration-content) group-hover:text-foreground',
                          isActive
                            ? 'text-foreground'
                            : 'text-muted-foreground',
                        )}
                      >
                        {step.title}
                      </span>
                      <span className="mt-0.5 block text-pretty">
                        {step.text}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <Scene className="max-h-[76svh]">
          <BudgetScene step={active} />
        </Scene>
      </div>
    </div>
  );
}

function StackedJourney() {
  return (
    <div className="mx-auto max-w-[80.5rem] px-5 py-16 sm:px-6 sm:py-20">
      <Title />
      <ol
        aria-label={label}
        className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2"
      >
        {steps.map((step, index) => (
          <li key={step.title}>
            <Scene>
              <BudgetScene step={index} />
            </Scene>
            <h3 className="text-title mt-4 text-2xl text-foreground">
              {step.title}
            </h3>
            <p className="mt-1 text-pretty">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
