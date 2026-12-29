import { useState } from 'react';
import { copy } from '@/copy';
import { cn } from '@/lib/utils';
import type { Lesson } from './lessons';

/** A small working task. Answers stay here: nothing is saved or scored. */
export function LessonPreview({ lesson }: { lesson: Lesson }) {
  const [picked, setPicked] = useState<string | null>(null);
  const answer = lesson.options.find(({ id }) => id === picked);

  return (
    <div>
      {lesson.material?.(picked)}
      <p className="text-title mt-5 text-lg leading-snug text-foreground first:mt-0">
        {lesson.question}
      </p>
      <div
        className={cn(
          'mt-3 grid gap-2',
          lesson.options.some(({ picture }) => picture) && 'grid-cols-2 gap-3',
        )}
      >
        {lesson.options.map(({ id, label, correct, picture }) => (
          <button
            key={id}
            type="button"
            aria-pressed={picked === id}
            aria-label={picture ? label : undefined}
            onClick={() => setPicked(id)}
            className={cn(
              'pressable min-h-12 rounded-lg border-[1.5px] border-b-[3px] border-input bg-white px-4 py-2.5 text-left text-ui font-normal text-foreground hover:border-primary',
              picture && 'p-2',
              picked === id &&
                (correct
                  ? 'border-success-text bg-success-soft'
                  : 'border-foreground'),
            )}
          >
            {picture ?? label}
          </button>
        ))}
      </div>
      {/* Two lines are reserved, so the panel does not jump. */}
      <p
        role="status"
        className={cn(
          'mt-3 min-h-12 text-ui text-foreground',
          answer?.correct && 'font-normal text-success-text',
        )}
      >
        {answer?.feedback ?? (
          <span className="text-muted-foreground">{copy.preview.free}</span>
        )}
      </p>
    </div>
  );
}
