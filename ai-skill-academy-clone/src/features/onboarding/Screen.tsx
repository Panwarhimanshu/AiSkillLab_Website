import { Lightbulb } from 'lucide-react';
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type Feedback = {
  right: boolean;
  title: string;
  text: string;
};

/**
 * One screen: a question or task, and usually an action bar under it. The bar takes
 * up room in the page and sticks to the bottom, so it never covers anything.
 */
export function Screen({
  title,
  support,
  above,
  feedback = null,
  actions,
  onSubmit,
  wide = false,
  children,
}: {
  title: string;
  support?: ReactNode;
  /** Small line over the title, such as the chosen tool. */
  above?: ReactNode;
  feedback?: Feedback | null;
  /** Without these the screen has no bar. */
  actions?: ReactNode;
  onSubmit?: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  // A new screen starts at its question, for eyes and for screen readers.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.();
  };

  const Frame = onSubmit ? 'form' : 'div';
  return (
    <Frame
      {...(onSubmit && { onSubmit: submit, noValidate: true })}
      className="flex flex-1 flex-col"
    >
      <div className="ob-content flex flex-1 flex-col px-5 pt-4 pb-6 sm:px-6 md:pt-2 md:pb-8">
        <div
          className={cn(
            'mx-auto w-full',
            // Tasks stay put on phones when the feedback opens below them.
            wide ? 'max-w-[46rem] md:my-auto' : 'my-auto max-w-[42rem]',
          )}
        >
          {above}
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-title text-center text-3xl leading-tight text-balance text-foreground outline-none md:text-4xl"
          >
            {title}
          </h1>
          {support && (
            <p className="mx-auto mt-2 max-w-[36rem] text-center text-base leading-snug text-balance md:text-lg md:leading-snug">
              {support}
            </p>
          )}
          {children}
        </div>
      </div>

      {actions && (
        <div
          data-result={
            feedback ? (feedback.right ? 'right' : 'wrong') : undefined
          }
          className="ob-bar sticky bottom-0 z-20 border-t-2 border-border bg-background pb-[env(safe-area-inset-bottom)]"
        >
          <div className="mx-auto flex max-w-[60rem] flex-col gap-3 px-5 py-3 sm:px-6 md:min-h-28 md:flex-row md:items-center md:gap-8 md:py-4">
            <div role="status" className="min-w-0 md:flex-1 empty:absolute">
              {feedback && (
                <div className="ob-feedback flex gap-3.5 md:items-center">
                  <span
                    aria-hidden
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-full text-white md:size-12',
                      feedback.right ? 'bg-success-text' : 'bg-amber-text',
                    )}
                  >
                    {feedback.right ? (
                      <svg viewBox="0 0 24 24" className="size-3/5">
                        <path
                          d="m5 12.5 4.8 4.800L19 7.5"
                          pathLength={1}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="pg-tick"
                        />
                      </svg>
                    ) : (
                      <Lightbulb className="size-1/2" strokeWidth={2.5} />
                    )}
                  </span>
                  <div>
                    <p
                      className={cn(
                        'text-title text-xl leading-tight',
                        feedback.right
                          ? 'text-success-text'
                          : 'text-amber-text',
                      )}
                    >
                      {feedback.title}
                    </p>
                    <p className="text-ui leading-snug text-pretty text-foreground">
                      {feedback.text}
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div
              className={cn(
                'flex shrink-0 items-center justify-between gap-3',
                feedback?.right &&
                  'max-md:flex-col-reverse max-md:items-stretch',
                !feedback && 'md:w-full',
              )}
            >
              {actions}
            </div>
          </div>
        </div>
      )}
    </Frame>
  );
}
