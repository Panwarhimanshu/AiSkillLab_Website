import { CourseIcon } from '@/components/icons/CourseIcon';
import {
  categories,
  launchCourses,
  upcomingCourses,
  type CourseId,
} from '@/features/catalogue/courses';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { cn } from '@/lib/utils';

type ListProps = { className?: string; onNavigate: () => void };

function useOpenFromMenu(onNavigate: () => void) {
  const { openPreview } = useDialogs();
  return (id: CourseId) => {
    onNavigate();
    openPreview(id);
  };
}

export function AvailableCourses({ className, onNavigate }: ListProps) {
  const open = useOpenFromMenu(onNavigate);

  return (
    <ul className={cn('grid', className)}>
      {launchCourses.map(({ id, name, outcome }) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => open(id)}
            className="group flex size-full gap-3.5 rounded-lg p-3.5 text-left transition-colors duration-(--duration-press) hover:bg-accent"
          >
            <CourseIcon id={id} className="icon-row size-8 shrink-0" />
            <span>
              <span className="block text-ui font-bold text-foreground">
                {name}
              </span>
              <span className="mt-0.5 block text-sm text-balance text-body">
                {outcome}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const columns = [
  categories.filter(({ id }) => id === 'digital' || id === 'workplace'),
  categories.filter(({ id }) => id === 'ai'),
  categories.filter(({ id }) => id === 'creative'),
];

export function UpcomingCourses({ className, onNavigate }: ListProps) {
  const open = useOpenFromMenu(onNavigate);

  return (
    <div className={cn('grid gap-y-5', className)}>
      {columns.map((column) => (
        <div key={column[0]?.id} className="grid content-start gap-y-3">
          {column.map((category) => (
            <section key={category.id}>
              <h3 className="text-sm text-muted-foreground nav:px-3.5">
                {category.name}
              </h3>
              <ul className="mt-1 text-ui font-normal text-foreground">
                {upcomingCourses
                  .filter((course) => course.category === category.id)
                  .map(({ id, name }) => (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => open(id)}
                        className="centre-text flex min-h-11 w-full items-center rounded-md text-left transition-colors duration-(--duration-press) hover:text-primary nav:min-h-8 nav:px-3.5"
                      >
                        <CourseIcon
                          id={id}
                          className="-mt-[0.1em] mr-2.5 size-6 shrink-0"
                        />
                        {name}
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}
