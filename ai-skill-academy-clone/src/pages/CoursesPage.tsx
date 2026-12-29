import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { copy } from '@/copy';
import { CourseRow } from '@/features/catalogue/CourseRow';
import {
  categories,
  coursesIn,
  findCourse,
} from '@/features/catalogue/courses';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { NotFoundPage } from './PendingPage';

const text = copy.courses;

/** All 24 courses. /courses/canva opens the list with that preview on top. */
export function CoursesPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const { openPreview } = useDialogs();
  const linked = findCourse(slug);
  const linkedId = linked?.id;

  useEffect(() => {
    if (linkedId) openPreview(linkedId);
    // Only when the address changes, not when a dialog opens or closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedId]);

  if (slug && !linked) return <NotFoundPage />;

  const chosen = categories.find(({ id }) => id === params.get('category'));
  const shown = chosen ? [chosen] : categories;
  const title = chosen?.name ?? text.catalogueTitle;

  return (
    <div className="mx-auto max-w-[80.5rem] px-5 pt-14 pb-24 sm:px-6 lg:pt-20">
      <title>{`${linked?.name ?? title} | ${copy.site.title}`}</title>
      <h1 className="text-section">{title}</h1>
      <p className="mt-3 max-w-xl text-lg text-pretty">
        {chosen?.summary ?? text.catalogueText}
      </p>

      <nav
        aria-label={text.filter}
        className="mt-8 flex flex-wrap gap-2 font-normal text-foreground"
      >
        {[{ id: '', name: text.all }, ...categories].map(({ id, name }) => (
          <Link
            key={id}
            to={id ? `/courses?category=${id}` : '/courses'}
            aria-current={(chosen?.id ?? '') === id ? 'true' : undefined}
            className="centre-text pressable inline-flex min-h-11 items-center rounded-full bg-muted px-5 hover:bg-tint aria-[current]:bg-foreground aria-[current]:text-white"
          >
            {name}
          </Link>
        ))}
      </nav>

      {shown.map((category) => (
        <section key={category.id} aria-label={category.name} className="mt-10">
          {!chosen && (
            <h2 className="text-title text-2xl text-foreground">
              {category.name}
            </h2>
          )}
          <ul className="mt-2 grid gap-x-16 md:grid-cols-2">
            {coursesIn(category.id).map((course) => (
              <li key={course.id} className="border-b border-border">
                <CourseRow course={course} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
