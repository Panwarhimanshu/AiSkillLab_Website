import { X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CourseIcon } from '@/components/icons/CourseIcon';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogTitle,
  ModalContent,
} from '@/components/ui/dialog';
import { copy } from '@/copy';
import {
  categories,
  coursesIn,
  findCourse,
  type Category,
  type CategoryId,
  type Course,
  type CourseId,
} from '@/features/catalogue/courses';
import { cn } from '@/lib/utils';
import { Preview } from './CoursePreview';

const text = copy.categories;

/**
 * The six courses of one category. A course opens its preview in the same
 * dialog, so there is a way back to the list.
 */
export function CategoryDialog({
  id,
  onClose,
  onCloseAutoFocus,
}: {
  id: CategoryId | null;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  // Keeps the last category on screen while the dialog fades out.
  const [shown, setShown] = useState(id);
  const [chosen, setChosen] = useState<CourseId | null>(null);
  const [last, setLast] = useState<CourseId | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  if (id && id !== shown) setShown(id);
  if (wasOpen !== (id !== null)) {
    setWasOpen(id !== null);
    // Every opening starts at the list.
    if (id) {
      setChosen(null);
      setLast(null);
    }
  }

  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (chosen && panel.current) panel.current.scrollTop = 0;
  }, [chosen]);

  const category = categories.find((item) => item.id === shown);
  const course = findCourse(chosen ?? undefined);

  return (
    <Dialog open={id !== null} onOpenChange={(open) => !open && onClose()}>
      {category && (
        <ModalContent
          ref={panel}
          aria-describedby={undefined}
          onCloseAutoFocus={onCloseAutoFocus}
          className={course ? 'max-w-[62rem]' : 'max-w-[46rem]'}
        >
          {course ? (
            <Preview
              key={course.id}
              course={course}
              onClose={onClose}
              onBack={() => setChosen(null)}
            />
          ) : (
            <CourseList
              category={category}
              returnTo={last}
              onChoose={(next) => {
                setLast(next);
                setChosen(next);
              }}
            />
          )}
        </ModalContent>
      )}
    </Dialog>
  );
}

function CourseList({
  category,
  returnTo,
  onChoose,
}: {
  category: Category;
  /** The course to focus after coming back from its preview. */
  returnTo: CourseId | null;
  onChoose: (id: CourseId) => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!returnTo) return;
    list.current
      ?.querySelector<HTMLElement>(`[data-course="${returnTo}"]`)
      ?.focus();
  }, [returnTo]);

  return (
    <div className="p-5 pb-6 sm:p-10">
      <DialogClose asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={text.close}
          className="absolute top-3 right-3 z-10 bg-white"
        >
          <X aria-hidden className="size-5" />
        </Button>
      </DialogClose>
      <DialogTitle className="text-title pr-12 text-3xl leading-tight text-balance text-foreground">
        {category.name}
      </DialogTitle>
      <ul ref={list} className="mt-4 sm:mt-6">
        {coursesIn(category.id).map((course) => (
          <li key={course.id} className="border-t border-border">
            <CourseChoice course={course} onChoose={onChoose} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function CourseChoice({
  course,
  onChoose,
}: {
  course: Course;
  onChoose: (id: CourseId) => void;
}) {
  const launch = course.status === 'launch';
  return (
    <button
      type="button"
      data-course={course.id}
      onClick={() => onChoose(course.id)}
      className="group flex min-h-20 w-full items-center gap-4 py-3 text-left -outline-offset-2 sm:gap-5"
    >
      <CourseIcon id={course.id} className="icon-row size-10 shrink-0" />
      <span className="flex grow flex-col gap-x-5 gap-y-1 sm:flex-row sm:items-center">
        <span className="grow">
          <span className="block text-lg leading-snug font-bold text-foreground">
            {course.name}
          </span>
          <span className="block text-ui leading-snug">{course.outcome}</span>
        </span>
        <span className="flex shrink-0 items-baseline gap-3 sm:block sm:text-right">
          <span
            className={cn(
              'block text-sm leading-snug',
              launch ? 'text-success-text' : 'text-muted-foreground',
            )}
          >
            {launch ? text.available : copy.courses.soon}
          </span>
          <span className="block text-ui leading-snug font-bold text-primary group-hover:underline">
            {launch ? text.preview : text.interest}
          </span>
        </span>
      </span>
    </button>
  );
}
