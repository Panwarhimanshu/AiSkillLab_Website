import { Check, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A choice inside a tool, in the tool's own colours. */
export function Chip({
  on,
  onClick,
  guide = false,
  plus = false,
  children,
}: {
  on: boolean;
  onClick: () => void;
  guide?: boolean;
  plus?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'pressable centre-text inline-flex min-h-11 items-center gap-2 rounded-[1.375rem] border-[1.5px] border-(--tool) bg-white px-4 text-left text-ui leading-snug font-normal text-(--tool-text) hover:bg-(--tool-soft) aria-pressed:border-(--tool-strong) aria-pressed:bg-(--tool-tint) aria-pressed:font-bold',
        guide && !on && 'ob-guide',
      )}
    >
      {on ? (
        <Check aria-hidden className="size-4 shrink-0" strokeWidth={3} />
      ) : (
        plus && (
          <Plus aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
        )
      )}
      {children}
    </button>
  );
}

/** A labelled row of choices. */
export function Tray({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className={className}>
      <p aria-hidden className="text-sm leading-tight text-body">
        {label}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
