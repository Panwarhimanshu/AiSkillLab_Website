import { ArrowLeft, Check, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { CourseObject } from '@/components/art/CourseObject';
import { Scene } from '@/components/art/Scene';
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
  findCourse,
  type Course,
  type CourseId,
  type FeaturedId,
} from '@/features/catalogue/courses';
import {
  courseAction,
  previewPrice,
  priceLabel,
} from '@/features/catalogue/offers';
import { courseEntryPath } from '@/features/handoff/course-entry';
import { cn } from '@/lib/utils';
import { LessonPreview } from './LessonPreview';
import { lessons } from './lessons';

export function CoursePreview({
  id,
  onClose,
  onCloseAutoFocus,
}: {
  id: CourseId | null;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  // Keeps the last course on screen while the dialog fades out.
  const [shown, setShown] = useState(id);
  if (id && id !== shown) setShown(id);
  const course = findCourse(shown ?? undefined);

  return (
    <Dialog open={id !== null} onOpenChange={(open) => !open && onClose()}>
      {course && (
        <ModalContent
          aria-describedby={undefined}
          onCloseAutoFocus={onCloseAutoFocus}
          className="max-w-[62rem]"
        >
          <Preview key={course.id} course={course} onClose={onClose} />
        </ModalContent>
      )}
    </Dialog>
  );
}

const fields = {
  digital: 'bg-field-sky',
  workplace: 'bg-field-mint',
  ai: 'bg-field-sand',
  creative: 'bg-field-sky',
};

export function Preview({
  course,
  onClose,
  onBack,
}: {
  course: Course;
  onClose: () => void;
  /** Given when the course was opened from its category's list. */
  onBack?: () => void;
}) {
  const [trying, setTrying] = useState(false);
  const [asked, setAsked] = useState(false);
  const lessonPanel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const fromList = onBack !== undefined;
  const launch = course.status === 'launch' ? course : null;
  const lesson = launch ? lessons[course.id as FeaturedId] : null;
  const category = categories.find(({ id }) => id === course.category);
  const action = courseAction(course, false);

  // The list that held the focus has gone. Move to the new content.
  useEffect(() => {
    if (fromList) title.current?.focus({ preventScroll: true });
  }, [fromList]);

  const startLesson = () => {
    setTrying(true);
    // Wait for the task to replace the picture before moving to it.
    requestAnimationFrame(() => {
      lessonPanel.current?.focus({ preventScroll: true });
      lessonPanel.current?.scrollIntoView({ block: 'nearest' });
    });
  };

  return (
    <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]">
      {onBack && (
        <Button
          variant="ghost"
          onClick={onBack}
          className="absolute top-3 left-3 z-10 bg-white"
        >
          <ArrowLeft aria-hidden className="size-5" />
          {copy.categories.back}
        </Button>
      )}
      <DialogClose asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={copy.preview.close}
          className="absolute top-3 right-3 z-10 bg-white"
        >
          <X aria-hidden className="size-5" />
        </Button>
      </DialogClose>

      <div
        ref={lessonPanel}
        tabIndex={-1}
        role={trying ? 'group' : undefined}
        aria-label={trying ? copy.preview.lesson : undefined}
        className={cn(
          'flex flex-col justify-center p-5 outline-none sm:p-8 md:min-h-[34rem]',
          // Clears the close button, which sits over this panel on phones.
          trying && 'max-md:pt-16',
          onBack && 'pt-18 sm:pt-18',
          fields[course.category],
        )}
      >
        {trying && lesson ? (
          <LessonPreview lesson={lesson} />
        ) : (
          <Scene className="mx-auto w-[min(62%,15rem)] md:w-full md:max-w-[22rem]">
            <CourseObject id={course.id} />
          </Scene>
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-8 md:pt-14">
        <p className="text-sm font-normal text-muted-foreground">
          {category?.name}
          {!launch && `. ${copy.courses.soon}`}
        </p>
        <DialogTitle
          ref={title}
          tabIndex={-1}
          className="text-title mt-1 pr-10 text-3xl leading-tight text-foreground outline-none"
        >
          {course.name}
        </DialogTitle>
        <p className="mt-3 text-lg text-body">
          {launch ? launch.description : course.outcome}
        </p>

        {launch ? (
          <>
            <ul className="mt-5 grid gap-2.5 text-foreground">
              {launch.skills.map((skill) => (
                <li key={skill} className="flex gap-3">
                  <Check
                    aria-hidden
                    strokeWidth={3}
                    className="mt-1 size-4 shrink-0 text-success-text"
                  />
                  {skill}
                </li>
              ))}
            </ul>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 text-ui">
              {[
                [copy.preview.level, copy.preview.beginner],
                [copy.preview.certificate, copy.preview.certificateTerms],
                [copy.preview.price, priceLabel(previewPrice)],
              ]
                .filter(([, detail]) => detail)
                .map(([term, detail]) => (
                  <div key={term}>
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="font-bold text-foreground">{detail}</dd>
                  </div>
                ))}
            </dl>
          </>
        ) : (
          <p className="mt-5 border-t border-border pt-5">
            {copy.preview.upcomingText}
          </p>
        )}

        <div className="mt-auto flex flex-wrap gap-3 pt-7">
          {action === 'interest' ? (
            <Button
              size="lg"
              aria-expanded={asked}
              onClick={() => setAsked(true)}
            >
              {copy.preview.interest}
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link to={courseEntryPath(course.id)} onClick={onClose}>
                {copy.preview.enrol}
              </Link>
            </Button>
          )}
          {lesson && !trying && (
            <Button variant="outline" size="lg" onClick={startLesson}>
              {copy.preview.try}
            </Button>
          )}
        </div>
        <p role="status" className={cn('text-foreground', asked && 'mt-4')}>
          {asked && copy.preview.interestClosed}
        </p>
      </div>
    </div>
  );
}
