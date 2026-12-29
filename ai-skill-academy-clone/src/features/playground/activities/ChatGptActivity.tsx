import { Check, Plus } from 'lucide-react';
import { CourseIcon } from '@/components/icons/CourseIcon';
import { click, defineActivity } from '../activity';
import { Typed } from '../Text';

const improvements = [
  { id: 'context', label: 'Add context' },
  { id: 'tone', label: 'Set tone' },
  { id: 'recipient', label: 'Add recipient' },
] as const;

type Improvement = (typeof improvements)[number]['id'];
type State = Record<Improvement, boolean>;

/** The prompt in pieces, with the pieces the visitor added marked. */
export function promptParts({ context, tone, recipient }: State) {
  const improved = context || tone || recipient;
  return [
    { text: improved ? 'Write ' : 'Write me ', added: false },
    tone
      ? { text: 'a polite email', added: true }
      : { text: 'an email', added: false },
    ...(recipient
      ? [{ text: ' to a university admissions officer', added: true }]
      : []),
    ...(context
      ? [
          {
            text: ' asking about the application deadline for an upcoming undergraduate programme',
            added: true,
          },
        ]
      : []),
    { text: '.', added: false },
  ];
}

/** Fixed sample replies. Nothing here calls an AI model. */
export function sampleReply({ context, tone, recipient }: State) {
  const greeting = recipient ? 'Dear Admissions Officer,' : 'Hi,';
  const body = context
    ? `${tone ? 'Could you please tell me' : 'What is'} the application deadline for your upcoming undergraduate programme?`
    : tone
      ? 'I hope you are well. I am writing to ask for some information.'
      : 'I am writing to you about something. Let me know what you think.';
  const ending = tone ? 'Thank you for your time.\nAlex' : 'Thanks,\nAlex';
  return `${greeting}\n${body}\n${ending}`;
}

export const chatGptActivity = defineActivity<State, Improvement>({
  initial: { context: false, tone: false, recipient: false },
  reduce: (state, id) => ({ ...state, [id]: !state[id] }),
  isComplete: ({ context, tone, recipient }) => context && tone && recipient,
  instruction: (state) => {
    const left = Object.values(state).filter((on) => !on).length;
    if (left === 3) return 'Improve this prompt.';
    return left
      ? 'See how the reply changed? Keep going.'
      : 'A clear prompt gets a useful reply.';
  },
  script: [
    ...click(2300, 'context', 'context' as const),
    ...click(4700, 'tone', 'tone' as const),
    ...click(6900, 'recipient', 'recipient' as const),
  ],
  duration: 11500,
  View: ({ state, act }) => (
    <div className="flex h-full flex-col gap-3 bg-(--tool-soft) p-3.5 @max-xs:p-3 @md:gap-3.5 @md:p-5">
      <p className="ml-auto max-w-[94%] rounded-[1.125rem] rounded-br-[0.25rem] bg-(--tool-strong) px-4 pt-3 pb-2 text-ui leading-snug text-white @max-xs:text-sm @max-xs:leading-snug @md:max-w-[84%] @md:text-base @md:leading-snug">
        <span className="sr-only">Your prompt: </span>
        {promptParts(state).map(({ text, added }) =>
          added ? (
            <mark key={text} className="pg-added rounded-[0.25rem] text-white">
              {text}
            </mark>
          ) : (
            <span key={text}>{text}</span>
          ),
        )}
      </p>

      <div className="flex min-h-0 flex-1 gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-(--tool) @max-xs:hidden">
          <CourseIcon id="chatgpt-fundamentals" className="size-5" />
        </span>
        <div className="min-w-0 pt-1">
          <p className="text-xs text-(--tool-text)">Sample reply</p>
          <p className="mt-0.5 text-ui leading-snug text-foreground @md:leading-normal @max-xs:text-sm @md:text-base">
            <Typed text={sampleReply(state)} delay={180} />
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Improve the prompt"
        className="flex flex-wrap gap-2 @max-xs:gap-1.5"
      >
        {improvements.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            data-demo={id}
            aria-pressed={state[id]}
            onClick={() => act(id)}
            className="centre-text pressable flex h-11 items-center gap-1.5 rounded-full border-[1.5px] border-(--tool) bg-white px-3.5 text-ui font-bold @max-xs:px-3 @max-xs:text-sm text-(--tool-text) hover:bg-(--tool-soft) aria-pressed:border-transparent aria-pressed:bg-(--tool-tint)"
          >
            {state[id] ? (
              <Check aria-hidden className="size-4" strokeWidth={3} />
            ) : (
              <Plus aria-hidden className="size-4" strokeWidth={2.5} />
            )}
            {label}
          </button>
        ))}
      </div>
    </div>
  ),
});
