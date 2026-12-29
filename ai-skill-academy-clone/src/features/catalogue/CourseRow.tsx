import { CourseIcon } from '@/components/icons/CourseIcon';
import { copy } from '@/copy';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { cn } from '@/lib/utils';
import type { Course } from './courses';

/** One course in a list. Opens the shared preview. */
export function CourseRow({
  course,
  onPoint,
}: {
  course: Course;
  /** Called when a mouse or keyboard focus reaches the row. */
  onPoint?: () => void;
}) {
  const { openPreview } = useDialogs();
  const launch = course.status === 'launch';

  return (
    <button
      type="button"
      onClick={() => openPreview(course.id)}
      onFocus={onPoint}
      onPointerEnter={(event) => event.pointerType === 'mouse' && onPoint?.()}
      className="group flex min-h-[4.5rem] w-full items-center gap-4 py-3 text-left"
    >
      <CourseIcon id={course.id} className="icon-row size-9 shrink-0" />
      <span className="grow">
        <span className="block leading-snug font-bold text-foreground transition-colors duration-(--duration-press) group-hover:text-primary">
          {course.name}
        </span>
        <span className="block text-ui leading-snug">{course.outcome}</span>
      </span>
      <span
        className={cn(
          'shrink-0 text-sm max-xs:sr-only',
          launch ? 'font-bold text-primary' : 'text-muted-foreground',
        )}
      >
        {launch ? copy.courses.try : copy.courses.soon}
      </span>
    </button>
  );
}
