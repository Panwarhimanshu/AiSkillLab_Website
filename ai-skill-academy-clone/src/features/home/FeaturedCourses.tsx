import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { useRef } from 'react';
import { CourseObject } from '@/components/art/CourseObject';
import { HeadingUnderline } from '@/components/art/moments';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import { launchCourses } from '@/features/catalogue/courses';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { useInView } from '@/lib/use-in-view';
import { useSettled } from './transition/settled';
import { offsetFrom, place, useCarousel } from './use-carousel';

export function FeaturedCourses() {
  const { isOpen, openPreview } = useDialogs();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(section, { live: true });
  /** The glide starts once the scroll has brought every course in. */
  const settled = useSettled();
  const count = launchCourses.length;
  const carousel = useCarousel(stage, count, isOpen || !visible || !settled);
  const { active, playing } = carousel;
  const course = launchCourses[active]!;
  const { name: tool } = copy.playground.tools[course.id];

  return (
    <section
      id="courses"
      data-scene="section"
      tabIndex={-1}
      ref={section}
      aria-roledescription="carousel"
      aria-label={copy.featured.label}
      className="overflow-hidden bg-ivory pt-12 pb-8 outline-none lg:pt-12 lg:pb-6"
    >
      <h2 data-scene="heading" className="text-section px-5 text-center">
        {copy.featured.title}{' '}
        <span className="relative inline-block">
          {copy.featured.titleEnd}
          <HeadingUnderline />
        </span>
      </h2>

      <div
        ref={stage}
        data-scene="stage"
        {...carousel.stageProps}
        className="relative mx-auto mt-4 -mb-4 grid lg:-mt-3 lg:-mb-5 max-w-[96rem] cursor-grab touch-pan-y place-items-center select-none [perspective:90rem] active:cursor-grabbing"
      >
        {launchCourses.map(({ id, name }, index) => {
          const isActive = index === active;
          const hidden = Math.abs(offsetFrom(index, active, count)) > 2;
          return (
            <div
              key={id}
              // Starting place only. The hook moves it from here.
              style={place(offsetFrom(index, 0, count))}
              data-live={(isActive && visible) || undefined}
              className="icon-lift relative col-start-1 row-start-1 aspect-square w-[clamp(11.5rem,26vw,17rem)] will-change-[transform,opacity]"
            >
              <div data-scene="art" className="size-full">
                <CourseObject id={id} />
              </div>
              {/* For mouse and touch. The buttons below do the same by keyboard, and
                  unlike these they do not move away while focused. */}
              <button
                type="button"
                tabIndex={-1}
                aria-hidden={hidden || undefined}
                aria-label={isActive ? `Preview ${name}` : `Show ${name}`}
                onClick={() =>
                  isActive ? openPreview(id) : carousel.show(index)
                }
                className="absolute inset-0 cursor-[inherit] rounded-xl"
              />
            </div>
          );
        })}
      </div>

      <div aria-live={playing ? 'off' : 'polite'} className="px-5 text-center">
        <h3
          key={course.id}
          className="text-title animate-[fade-in_300ms_ease] text-3xl leading-tight text-foreground lg:text-4xl lg:leading-tight"
        >
          {course.name}
        </h3>
        <p
          key={course.description}
          // Room for the longest one, so nothing below moves as they change.
          className="mx-auto mt-1 min-h-[4lh] max-w-[46rem] animate-[fade-in_300ms_ease] text-xl leading-snug text-balance text-body-strong xs:min-h-[3lh] sm:min-h-[2lh] lg:text-lead lg:leading-snug"
        >
          {course.description}
        </p>
      </div>

      <div className="mt-4 px-5 text-center">
        <Button
          size="cta"
          className="w-full max-w-88 sm:w-auto sm:min-w-80"
          onClick={() => openPreview(course.id)}
        >
          {copy.featured.explore(tool)}
          <ArrowRight aria-hidden />
        </Button>
      </div>

      <div className="mt-3.5 flex items-center justify-center gap-1 text-muted-foreground">
        <Button
          variant="ghost"
          size="icon"
          className="text-current"
          aria-label={copy.featured.previous}
          onClick={() => carousel.move(-1)}
        >
          <ChevronLeft aria-hidden className="size-5" />
        </Button>
        {!carousel.reduced && (
          <Button
            variant="ghost"
            size="icon"
            className="text-current"
            aria-label={playing ? copy.featured.pause : copy.featured.play}
            onClick={carousel.toggle}
          >
            {playing ? (
              <Pause aria-hidden className="size-4" />
            ) : (
              <Play aria-hidden className="size-4" />
            )}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="text-current"
          aria-label={copy.featured.next}
          onClick={() => carousel.move(1)}
        >
          <ChevronRight aria-hidden className="size-5" />
        </Button>
      </div>
    </section>
  );
}
