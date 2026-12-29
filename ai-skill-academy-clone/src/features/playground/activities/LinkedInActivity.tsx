import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { click, defineActivity } from '../activity';
import { Typed } from '../Text';

/** `says` is how the choice reads in the headline. */
const questions = [
  {
    id: 'interest',
    label: 'Career interest',
    options: [
      { label: 'Marketing', says: 'Marketing Student' },
      { label: 'Design', says: 'Design Student' },
      { label: 'Finance', says: 'Finance Student' },
    ],
  },
  {
    id: 'skill',
    label: 'Skill',
    options: [
      { label: 'Content Creation', says: 'Content Creator' },
      { label: 'Research', says: 'Researcher' },
      { label: 'Video Editing', says: 'Video Editor' },
    ],
  },
  {
    id: 'goal',
    label: 'Goal',
    options: [
      { label: 'Seeking Internship', says: 'Seeking Internship Opportunities' },
      { label: 'First Job', says: 'Seeking an Entry-Level Role' },
      { label: 'Volunteering', says: 'Open to Volunteering' },
    ],
  },
] as const;

type Question = (typeof questions)[number]['id'];
type State = Record<Question, number | null> & { open: Question };
type Action =
  | { type: 'open'; question: Question }
  | { type: 'choose'; question: Question; option: number };

const chosen = (state: State) =>
  questions.flatMap(({ id, options }) => {
    const index = state[id];
    return index === null ? [] : [options[index]!];
  });

export const headline = (state: State) => {
  const parts = chosen(state).map(({ says }) => says);
  if (!parts.length) return 'Student';
  return (state.interest === null ? ['Student', ...parts] : parts).join(' | ');
};

export const linkedInActivity = defineActivity<State, Action>({
  initial: { interest: null, skill: null, goal: null, open: 'interest' },
  reduce: (state, action) => {
    if (action.type === 'open') return { ...state, open: action.question };
    const next = { ...state, [action.question]: action.option };
    // Move on to the next unanswered question. Stay on the last one.
    const open =
      questions.find(({ id }) => next[id] === null)?.id ?? action.question;
    return { ...next, open };
  },
  isComplete: (state) => chosen(state).length === questions.length,
  instruction: (state) =>
    [
      'Say more than “Student”.',
      'Good start. Add a skill.',
      'Now add a goal.',
      'Now it says who you are.',
    ][chosen(state).length]!,
  script: [
    ...click<Action>(2100, 'interest-0', {
      type: 'choose',
      question: 'interest',
      option: 0,
    }),
    ...click<Action>(4300, 'skill-0', {
      type: 'choose',
      question: 'skill',
      option: 0,
    }),
    ...click<Action>(6500, 'goal-0', {
      type: 'choose',
      question: 'goal',
      option: 0,
    }),
  ],
  duration: 10800,
  View: ({ state, act }) => {
    const count = chosen(state).length;
    const open = questions.find(({ id }) => id === state.open)!;
    const skill =
      state.skill === null ? null : questions[1].options[state.skill]!.label;

    return (
      <div className="flex h-full flex-col bg-white text-foreground">
        <Cover />
        <div className="relative min-h-0 flex-1 px-4 @md:px-5">
          <Avatar />
          <div className="flex items-start justify-between gap-2 pt-2 pl-[5.75rem] @md:pl-[7rem]">
            <p className="text-title text-lg leading-tight whitespace-nowrap @md:text-xl">
              Alex Rao
            </p>
            <div className="shrink-0 pt-0.5 text-right">
              <p className="text-xs leading-none text-body">
                <span className="@max-md:sr-only">Headline: </span>
                {count} of 3 details
              </p>
              <div aria-hidden className="mt-2 grid grid-cols-3 gap-1">
                {questions.map(({ id }, index) => (
                  <span key={id} className="h-1.5 rounded-full bg-muted">
                    <span
                      className={cn(
                        'block h-full origin-left rounded-full bg-(--tool-strong) transition-transform duration-400 ease-out',
                        index >= count && 'scale-x-0',
                      )}
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-6 min-h-[4.125rem] text-base leading-snug font-normal @md:mt-7 @md:min-h-[3.375rem] @md:text-xl @md:leading-snug">
            <span className="sr-only">Headline: </span>
            <Typed
              text={headline(state)}
              className={count ? 'pg-changed' : undefined}
            />
          </p>
          <p className="mt-2 flex h-7 items-center gap-2 text-sm text-body">
            Skills
            {skill ? (
              <span
                key={skill}
                className="pg-result rounded-full bg-(--tool-tint) px-3 py-1 font-normal text-(--tool-text)"
              >
                {skill}
              </span>
            ) : (
              <span className="text-muted-foreground">None added yet</span>
            )}
          </p>
        </div>

        <div className="bg-(--tool-soft) px-3 pt-1 pb-3 @md:px-4">
          <div className="flex" role="group" aria-label="Profile details">
            {questions.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={state.open === id}
                onClick={() => act({ type: 'open', question: id })}
                className="centre-text flex h-11 items-center gap-1 px-2 text-sm font-normal whitespace-nowrap text-body @max-xs:px-1.5 @max-xs:text-xs transition-colors duration-150 hover:text-foreground aria-pressed:font-bold aria-pressed:text-(--tool-text) aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-8"
              >
                {state[id] !== null && (
                  <Check aria-hidden className="size-3.5" strokeWidth={3} />
                )}
                {label}
              </button>
            ))}
          </div>
          <div
            key={open.id}
            role="group"
            aria-label={open.label}
            className="flex min-h-[5.875rem] flex-wrap content-start gap-1.5 pt-1 @md:min-h-12 @md:gap-2"
          >
            {open.options.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                data-demo={`${open.id}-${index}`}
                aria-pressed={state[open.id] === index}
                onClick={() =>
                  act({ type: 'choose', question: open.id, option: index })
                }
                style={{ animationDelay: `${index * 45}ms` }}
                className="pg-rise pressable centre-text h-11 rounded-full border-[1.5px] border-(--tool-strong) bg-white px-3.5 text-ui font-bold text-(--tool-text) hover:bg-(--tool-tint) aria-pressed:bg-(--tool-strong) aria-pressed:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  },
});

/** An abstract city morning, drawn for this profile. */
export function Cover() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 84"
      preserveAspectRatio="xMidYMid slice"
      className="h-[4.25rem] w-full shrink-0 @md:h-[5rem]"
    >
      <path fill="#cfe3fb" d="M0 0h600v84H0z" />
      <circle cx="452" cy="46" r="26" fill="#fff" />
      <path fill="#9cc4f2" d="M0 60q80-34 170-12t180-8 250 10v34H0Z" />
      <path
        fill="#3f7fc8"
        d="M250 84V52h26v32h8V40h30v44h8V58h24v26h140V50h22v34h8V38h26v46h8V56h28v28Z"
        opacity="0.55"
      />
      <path fill="#0a5cad" d="M0 76q120-20 250-4t350-6v18H0Z" />
    </svg>
  );
}

export function Avatar() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 96 96"
      className="absolute -top-9 left-3.5 size-[5.25rem] rounded-full bg-white p-1 @md:-top-10 @md:left-4 @md:size-[6.25rem]"
    >
      <circle cx="48" cy="48" r="48" fill="#ffd9a0" />
      <path d="M12 82q6-24 36-24t36 24a48 48 0 0 1-72 0Z" fill="#0a5cad" />
      <path d="M40 52h16v12q-8 8-16 0Z" fill="#a9673f" />
      <path d="M31 36q0-16 17-16t17 16v6q0 16-17 16T31 42Z" fill="#c07a4d" />
      <path
        d="M28 38q-4-24 20-25 23 0 20 24-3-9-10-12-12 6-26 3-3 4-4 10Z"
        fill="#26190f"
      />
      <path
        d="M41 40v1M55 40v1M42 48q6 5 12 0"
        fill="none"
        stroke="#26190f"
        strokeWidth="2.600"
        strokeLinecap="round"
      />
      <path d="M38 60l10 9 10-9 5 2-15 17-15-17Z" fill="#fff" />
    </svg>
  );
}
