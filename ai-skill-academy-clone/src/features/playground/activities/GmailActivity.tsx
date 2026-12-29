import { Bold, Check, Italic, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { click, defineActivity } from '../activity';
import { Typed } from '../Text';

const suggestions = [
  { id: 'subject', label: 'Improve subject' },
  { id: 'tone', label: 'Make professional' },
  { id: 'closing', label: 'Add closing' },
] as const;
const formats = [
  { id: 'bold', label: 'Bold', Icon: Bold },
  { id: 'italic', label: 'Italic', Icon: Italic },
] as const;

type Suggestion = (typeof suggestions)[number]['id'];
type Format = (typeof formats)[number]['id'];
type State = Record<Suggestion | Format, boolean>;

/** Underlines wording that a suggestion would replace. */
const weak =
  'underline decoration-(--tool) decoration-wavy decoration-[1.5px] underline-offset-4';

export const gmailActivity = defineActivity<State, Suggestion | Format>({
  initial: {
    subject: false,
    tone: false,
    closing: false,
    bold: false,
    italic: false,
  },
  reduce: (state, id) => ({ ...state, [id]: !state[id] }),
  isComplete: ({ subject, tone, closing }) => subject && tone && closing,
  instruction: ({ subject, tone, closing }) => {
    const left = [subject, tone, closing].filter((on) => !on).length;
    if (left === 3) return 'Make this email professional.';
    return left
      ? 'Better. What else does it need?'
      : 'Clear, polite and complete.';
  },
  script: [
    ...click(2200, 'subject', 'subject' as const),
    ...click(4300, 'tone', 'tone' as const),
    ...click(6700, 'closing', 'closing' as const),
  ],
  duration: 11000,
  View: ({ state, act }) => (
    <div className="flex h-full flex-col bg-white text-ui text-foreground @md:text-base">
      <div className="flex items-center justify-between bg-(--tool-soft) pr-1.5 pl-4 text-sm font-bold @md:pl-5">
        New message
        <div role="group" aria-label="Formatting" className="flex">
          {formats.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-pressed={state[id]}
              onClick={() => act(id)}
              className="pressable grid size-11 place-items-center rounded-md text-body hover:bg-muted aria-pressed:bg-(--tool-tint) aria-pressed:text-(--tool-text)"
            >
              <Icon aria-hidden className="size-[1.125rem]" />
            </button>
          ))}
        </div>
      </div>
      <dl className="px-4 @md:px-5">
        <div className="centre-text flex h-10 items-center gap-2 border-b border-border">
          <dt className="text-sm text-muted-foreground">To</dt>
          <dd className="rounded-full border border-border px-2.5 py-0.5 text-sm">
            Admissions Team
          </dd>
        </div>
        <div className="centre-text flex h-10 items-center gap-2 border-b border-border">
          <dt className="sr-only">Subject</dt>
          <dd className="truncate font-bold">
            {state.subject ? (
              <Typed
                text="Enquiry About Available Courses"
                className="pg-changed"
              />
            ) : (
              <span className={weak}>need information</span>
            )}
          </dd>
        </div>
      </dl>

      <div
        className={cn(
          'min-h-0 flex-1 overflow-hidden px-4 pt-3 leading-normal @max-xs:text-sm @max-xs:leading-snug @md:px-5',
          state.bold && 'font-bold',
          state.italic && 'italic',
        )}
      >
        <p>
          {state.tone ? (
            <Typed
              text={
                'Dear Admissions Team,\nI would like to learn more about your available courses and their application requirements.'
              }
              className="pg-changed"
            />
          ) : (
            <span className={weak}>
              hey, can you tell me about your courses?
            </span>
          )}
        </p>
        {state.closing && (
          <p className="mt-2">
            <Typed
              text={'Thank you for your assistance.\nKind regards,\nAlex'}
              className="pg-changed"
            />
          </p>
        )}
      </div>

      <div className="px-3 pb-3 @md:px-4 @md:pb-4">
        <div
          role="group"
          aria-label="Suggestions"
          className="flex flex-wrap gap-1.5"
        >
          {suggestions.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              data-demo={id}
              aria-pressed={state[id]}
              onClick={() => act(id)}
              className="centre-text pressable flex h-11 items-center gap-1.5 rounded-md bg-(--tool-soft) px-3 text-sm @max-lg:px-2 @max-lg:text-xs font-bold text-(--tool-text) hover:bg-(--tool-tint) aria-pressed:bg-muted aria-pressed:text-body"
            >
              {state[id] ? (
                <Check aria-hidden className="size-4" strokeWidth={3} />
              ) : (
                <Sparkles aria-hidden className="size-4 @max-lg:hidden" />
              )}
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  ),
});
