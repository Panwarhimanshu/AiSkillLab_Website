import { Minus } from 'lucide-react';
import { useRef } from 'react';
import { copy } from '@/copy';
import { cn } from '@/lib/utils';
import type { DemoPhase } from '../use-demo';
import { listings } from './content';
import { EvidenceLine } from './EvidenceLine';

type ChatGptSceneProps = {
  phase: DemoPhase;
  prompt: string;
  step: number;
};

const longest = Math.max(...listings.map(({ months }) => months));
const fade = 'transition-opacity duration-(--duration-content) ease-out';

/** A simplified AI chat above the listings its answer should be based on. */
export function ChatGptScene({ phase, prompt, step }: ChatGptSceneProps) {
  const scene = useRef<HTMLDivElement>(null);
  const correct = phase === 'correct';
  const typed = prompt.slice(0, step);
  const showReply = step > prompt.length;
  const showEvidence = step > prompt.length + 1;

  return (
    <div ref={scene} className="relative">
      <EvidenceLine scene={scene} visible={correct} />

      <div className="-mx-2 rounded-xl bg-accent px-[1.125rem] pt-4 pb-3 sm:mx-0 lg:px-[1.625rem] lg:pt-[1.375rem] lg:pb-3.5">
        <p
          className={cn(
            'ml-auto w-fit max-w-[calc(100%-2.25rem)] rounded-[1rem] rounded-br-[0.25rem] bg-background px-[0.9375rem] py-2 text-foreground',
            fade,
            step === 0 && 'opacity-0',
          )}
        >
          <span className="sr-only">{prompt}</span>
          {/* Untyped letters keep their space, so the bubble does not grow. */}
          <span aria-hidden>
            {typed}
            <span className="invisible">{prompt.slice(step)}</span>
          </span>
        </p>

        <div className={cn(fade, !showReply && 'opacity-0')}>
          <p className="mt-2 text-xs text-muted-foreground lg:mt-2.5">
            {copy.demo.chatgpt.sample}
          </p>
          <p className="text-title mt-0.5 text-xl leading-snug text-foreground sm:text-2xl lg:text-2xl">
            {copy.demo.chatgpt.claim}{' '}
            <span
              data-claim
              className={cn(
                'whitespace-nowrap transition-shadow duration-(--duration-content)',
                correct
                  ? 'shadow-[inset_0_-0.34em_var(--color-mark-neutral)]'
                  : 'shadow-[inset_0_-0.34em_var(--color-mark)]',
              )}
            >
              {copy.demo.chatgpt.claimMark}
            </span>
          </p>
        </div>
        <p
          className={cn(
            'mt-1.5 flex min-h-5 items-center gap-1.5 text-sm font-normal text-foreground',
            fade,
            !correct && 'invisible opacity-0',
          )}
        >
          <Minus aria-hidden className="size-4" strokeWidth={2.5} />
          {copy.demo.chatgpt.unsupported}
        </p>
      </div>

      <div
        className={cn(
          'mt-5 lg:mt-6 lg:pr-6',
          fade,
          !showEvidence && 'opacity-0',
        )}
      >
        <div
          aria-hidden
          className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-x-3 text-xs text-muted-foreground sm:grid-cols-[6.5rem_minmax(0,1fr)_7rem] sm:gap-x-4"
        >
          <span className="sm:col-start-2">{copy.demo.chatgpt.length}</span>
          <span>{copy.demo.chatgpt.tuition}</span>
        </div>
        <ul className="mt-1.5 grid gap-2.5">
          {listings.map(({ name, months }, index) => (
            <li
              key={name}
              className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-x-3 gap-y-1 text-ui font-normal text-foreground sm:grid-cols-[6.5rem_minmax(0,1fr)_7rem] sm:gap-x-4"
            >
              <span className="col-span-2 sm:col-span-1">
                {copy.demo.chatgpt[name]}
              </span>
              <span
                style={{
                  width: `${(months / longest) * 100}%`,
                  transitionDelay: showEvidence ? `${index * 70}ms` : undefined,
                }}
                className={cn(
                  'centre-text text-title flex h-[3.125rem] items-center rounded-md px-4 text-base whitespace-nowrap transition-[clip-path,background-color,color,box-shadow] duration-(--duration-content) ease-out',
                  showEvidence
                    ? '[clip-path:inset(0)]'
                    : '[clip-path:inset(0_100%_0_0)]',
                  phase === 'wrong'
                    ? 'bg-background text-foreground shadow-[inset_0_0_0_2.5px_var(--color-foreground)]'
                    : correct
                      ? 'bg-muted text-body'
                      : 'bg-tint text-accent-foreground',
                )}
              >
                <span className="sr-only">{copy.demo.chatgpt.length}: </span>
                {months} {copy.demo.chatgpt.months}
              </span>
              <span
                data-fee
                className={cn(
                  'relative grid h-[3.125rem] place-items-center rounded-md text-sm transition-[background-color,color,border-color] duration-(--duration-content)',
                  correct
                    ? 'border-2 border-success-text bg-success-soft font-bold text-success-text'
                    : 'border-[1.5px] border-dashed border-input bg-background text-body',
                )}
              >
                <span>
                  <span className="sr-only">{copy.demo.chatgpt.tuition}: </span>
                  {copy.demo.chatgpt.notListed}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
