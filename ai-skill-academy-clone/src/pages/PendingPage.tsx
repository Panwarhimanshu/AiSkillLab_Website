import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CourseIcon } from '@/components/icons/CourseIcon';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import { findCourse } from '@/features/catalogue/courses';

function Notice({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto min-h-[60svh] max-w-page px-5 pt-20 pb-24 sm:px-6 lg:pt-32">
      <title>{`${heading} | ${copy.site.title}`}</title>
      <h1 className="text-title text-4xl leading-tight text-foreground lg:text-5xl">
        {heading}
      </h1>
      <p className="mt-4 text-lg">{children}</p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/">{copy.pending.home}</Link>
      </Button>
    </div>
  );
}

/** Stands in for a page that is planned but not built. */
export function PendingPage({ heading }: { heading: string }) {
  return <Notice heading={heading}>{copy.pending.text}</Notice>;
}

/**
 * Where a chosen course is handed over. See course-entry.ts for what happens
 * here later. Accounts do not exist yet, so this only shows the course from the
 * address. It signs nobody in, enrols nobody and stores nothing.
 */
export function PendingRegisterPage() {
  const [params] = useSearchParams();
  const course = findCourse(params.get('course') ?? undefined);
  if (!course) return <PendingPage heading={copy.pending.register} />;

  return (
    <div className="mx-auto flex min-h-[60svh] max-w-[46rem] flex-col items-center px-5 pt-14 pb-24 text-center sm:px-6 lg:pt-20">
      <title>{`${copy.pending.start(course.name)} | ${copy.site.title}`}</title>
      <CourseIcon id={course.id} className="size-20 lg:size-24" />
      <h1 className="text-title mt-6 text-4xl leading-tight text-balance text-foreground lg:text-5xl lg:leading-tight">
        {copy.pending.start(course.name)}
      </h1>
      <p className="mt-3 max-w-[34rem] text-xl leading-snug text-balance text-body-strong">
        {copy.pending.chosen}{' '}
        <strong className="font-bold text-foreground">{course.name}</strong>.{' '}
        {copy.pending.enrolment} {copy.pending.later}
      </p>
      <div className="mt-8 flex w-full max-w-88 flex-col justify-center gap-4 sm:max-w-none sm:flex-row">
        <Button asChild size="cta">
          <Link to={`/courses/${course.id}`}>{copy.pending.details}</Link>
        </Button>
        <Button asChild size="cta" variant="outline">
          <Link to="/onboarding">{copy.pending.another}</Link>
        </Button>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <Notice heading={copy.pending.notFoundTitle}>
      {copy.pending.notFoundText}
    </Notice>
  );
}
