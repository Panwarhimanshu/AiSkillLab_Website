import { Eye, PencilLine } from 'lucide-react';
import { cn } from '@/lib/utils';
import { defineLesson } from '../challenge-types';
import { Chip, Tray } from './parts';

const suggestions = [
  'Workshop?',
  'Which workshop would you like to attend?',
  'Tell us about yourself',
];
const types = [
  { id: 'paragraph', label: 'Paragraph' },
  { id: 'date', label: 'Date' },
  { id: 'radio', label: 'Multiple choice' },
  { id: 'checkbox', label: 'Checkboxes' },
  { id: 'select', label: 'Drop-down' },
] as const;
type Type = (typeof types)[number]['id'];
const choices = [
  'AI Fundamentals',
  'Digital Productivity',
  'Creative Design',
  'Another workshop',
];
const NEEDED = 3;

type State = {
  question: string;
  type: Type;
  options: readonly string[];
  required: boolean;
  preview: boolean;
  answer: string;
  /** The empty form was refused once, so the guest saw validation work. */
  refused: boolean;
  error: boolean;
  sent: boolean;
};
type Action =
  | { type: 'question'; text: string }
  | { type: 'kind'; kind: Type }
  | { type: 'option'; option: string }
  | { type: 'required' }
  | { type: 'preview' }
  | { type: 'answer'; answer: string }
  | { type: 'submit' };

/** Objective signs of a clear question. The wording is up to the guest. */
export function checkQuestion(text: string) {
  const question = text.trim();
  if (!question) return 'The question is empty. What do you need to know?';
  if (!/workshop|session|class|course/i.test(question))
    return 'You need to know which workshop people want. Ask about that.';
  if (question.split(/\s+/).length < 4)
    return 'That’s very short. Write it as a full question, so nobody has to guess.';
  if (!question.endsWith('?'))
    return 'Almost! End it with a question mark, so people know to answer.';
  return true;
}

export const formsLesson = defineLesson<State, Action>({
  goals: ['studies', 'productivity', 'business', 'job'],
  initial: {
    question: '',
    type: 'paragraph',
    options: [],
    required: false,
    preview: false,
    answer: '',
    refused: false,
    error: false,
    sent: false,
  },
  reduce: (state, action) => {
    switch (action.type) {
      case 'question':
        return { ...state, question: action.text };
      case 'kind':
        return { ...state, type: action.kind };
      case 'option':
        return {
          ...state,
          options: state.options.includes(action.option)
            ? state.options.filter((option) => option !== action.option)
            : [...state.options, action.option],
        };
      case 'required':
        return { ...state, required: !state.required, sent: false };
      case 'preview':
        return {
          ...state,
          preview: !state.preview,
          answer: '',
          error: false,
          sent: false,
        };
      case 'answer':
        return { ...state, answer: action.answer, error: false };
      case 'submit': {
        if (state.required && !state.answer)
          return { ...state, error: true, refused: true };
        return { ...state, sent: true };
      }
    }
  },
  challenges: [
    {
      title: 'Create your first question.',
      task: 'You’re planning a few workshops. Ask people which one they want to join. Type it, or start from a suggestion.',
      brief: 'Ask which workshop people want to join.',
      hint: 'A clear question is a full sentence. It makes sense without any explanation.',
      check: ({ question }) => checkQuestion(question),
      praise: 'Nice and clear!',
      lesson:
        'People answer a clear question faster, and you get fewer mix-ups.',
      skill: 'Wrote a clear form question',
    },
    {
      title: 'Choose the right answer format.',
      task: 'Each person can join one workshop. Choose a question type that allows one answer, then add at least three options.',
      brief: 'Pick a one-answer type and add three options.',
      hint: 'Multiple choice lets people pick exactly one answer from a list.',
      check: ({ type, options }) => {
        if (type === 'paragraph')
          return 'With a paragraph, everyone writes something different. Give them a list to pick from.';
        if (type === 'date')
          return 'A date tells you when, not which workshop. Try a type with a list.';
        if (type === 'checkbox')
          return 'Checkboxes let people pick several. Here each person can join only one.';
        if (options.length < NEEDED)
          return `Good type. Now add ${NEEDED - options.length === 1 ? 'one more option' : `${NEEDED - options.length} more options`}.`;
        return true;
      },
      praise: 'The right fit!',
      lesson:
        'When everyone picks from the same list, the answers are easy to count.',
      skill: 'Chose the right answer format',
    },
    {
      title: 'Preview your form.',
      task: 'Turn on Required and open the preview. Submit it empty to see what happens, then choose an answer and submit again.',
      brief: 'Require an answer, then test the form empty and filled in.',
      hint: 'Required is the switch under your options. Preview is at the top of the form.',
      check: ({ required, preview, refused, sent }) => {
        if (!required)
          return 'People could skip this question. Turn on Required.';
        if (!refused)
          return preview
            ? 'Press Submit without choosing anything. What does the form do?'
            : 'Now open the preview and test your form.';
        if (!sent) return 'Now choose an answer and press Submit again.';
        return true;
      },
      praise: 'Your form works!',
      lesson:
        'Testing it yourself first catches problems before anyone else sees them.',
      skill: 'Tested a form before sharing',
    },
  ],
  View: ({ state, act, stage, guided, result }) => {
    const { question, type, options, required, preview, answer } = state;
    const guide = guided && !result;
    const PreviewIcon = preview ? PencilLine : Eye;
    const previewing = stage === 2 && preview;

    return (
      <div className="bg-(--tool-soft) text-foreground">
        <div className="flex min-h-14 items-center justify-between gap-2 bg-(--tool-strong) py-1.5 pr-2 pl-4 text-white md:pl-5">
          <p className="centre-text text-title text-lg leading-tight">
            Workshop registration
          </p>
          {stage === 2 && (
            <button
              type="button"
              onClick={() => act({ type: 'preview' })}
              className={cn(
                'pressable centre-text flex h-11 items-center gap-1.5 rounded-full bg-(--tool-text) px-4 text-ui font-bold hover:bg-[#3b1f7a] focus-visible:outline-white',
                guide && required && !preview && 'ob-guide',
              )}
            >
              <PreviewIcon aria-hidden className="size-4" />
              {preview ? 'Edit' : 'Preview'}
            </button>
          )}
        </div>

        <div className="p-3 md:p-5">
          {previewing ? (
            <div className="pg-flip rounded-lg bg-white p-4 md:p-5">
              {state.sent ? (
                <div className="grid min-h-[14rem] place-content-center text-center">
                  <p className="text-title text-xl">Thanks, Alex!</p>
                  <p className="mt-1 text-base">You chose {answer}.</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Practice only. Nothing was sent.
                  </p>
                </div>
              ) : (
                <>
                  <p className="flex gap-2 border-b border-border pb-2 text-ui">
                    <span className="text-muted-foreground">Name</span>
                    Alex Rao (sample)
                  </p>
                  <fieldset
                    className="mt-3"
                    aria-describedby={state.error ? 'forms-error' : undefined}
                  >
                    <legend className="text-title text-lg leading-snug wrap-anywhere">
                      {question}
                      {required && (
                        <span className="text-[#b42318]">
                          <span aria-hidden>{'\u00a0*'}</span>
                          <span className="sr-only"> (required)</span>
                        </span>
                      )}
                    </legend>
                    {type === 'select' ? (
                      <select
                        aria-label={question}
                        value={answer}
                        onChange={(event) =>
                          act({ type: 'answer', answer: event.target.value })
                        }
                        className="centre-text mt-2 h-11 w-full rounded-md border border-input bg-white px-3 text-base"
                      >
                        <option value="" disabled>
                          Choose
                        </option>
                        {options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      options.map((option) => (
                        <label
                          key={option}
                          className="centre-text flex min-h-11 cursor-pointer items-center gap-3 text-base"
                        >
                          <input
                            type="radio"
                            name="forms-answer"
                            checked={answer === option}
                            onChange={() =>
                              act({ type: 'answer', answer: option })
                            }
                            className="size-5 accent-(--tool-strong)"
                          />
                          {option}
                        </label>
                      ))
                    )}
                  </fieldset>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <button
                      type="button"
                      onClick={() => act({ type: 'submit' })}
                      className={cn(
                        'pressable centre-text h-11 rounded-md bg-(--tool-strong) px-5 text-ui font-bold text-white hover:bg-(--tool-text)',
                        guide && (!state.refused || answer) && 'ob-guide',
                      )}
                    >
                      Submit
                    </button>
                    <p
                      id="forms-error"
                      role="alert"
                      className="text-ui font-bold text-[#b42318]"
                    >
                      {state.error && 'This question is required.'}
                    </p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="rounded-lg bg-white p-4 md:p-5">
              {stage === 0 ? (
                <label className="block">
                  <span className="text-sm text-body">Your question</span>
                  <input
                    value={question}
                    maxLength={80}
                    autoComplete="off"
                    enterKeyHint="done"
                    onChange={(event) =>
                      act({ type: 'question', text: event.target.value })
                    }
                    className={cn(
                      'centre-text mt-1 block h-12 w-full rounded-t-md border-b-2 border-(--tool) bg-(--tool-soft) px-3 text-base outline-offset-0',
                      guide && !question && 'ob-guide',
                    )}
                  />
                </label>
              ) : (
                <p className="text-title text-lg leading-snug wrap-anywhere">
                  {question}
                </p>
              )}

              {stage === 0 && (
                <Tray label="Suggestions" className="mt-4">
                  {suggestions.map((text) => (
                    <Chip
                      key={text}
                      on={question === text}
                      onClick={() => act({ type: 'question', text })}
                    >
                      {text}
                    </Chip>
                  ))}
                </Tray>
              )}

              {stage === 1 && (
                <>
                  <Tray label="Question type" className="mt-3">
                    {types.map(({ id, label }) => (
                      <Chip
                        key={id}
                        on={type === id}
                        guide={guide && type === 'paragraph' && id === 'radio'}
                        onClick={() => act({ type: 'kind', kind: id })}
                      >
                        {label}
                      </Chip>
                    ))}
                  </Tray>
                  {type === 'paragraph' || type === 'date' ? (
                    <p className="mt-4 border-b border-dotted border-input pb-1 text-base text-muted-foreground">
                      {type === 'date'
                        ? 'Day, month, year'
                        : 'Long answer text'}
                    </p>
                  ) : (
                    <Tray label="Add options" className="mt-4">
                      {choices.map((option) => (
                        <Chip
                          key={option}
                          plus
                          on={options.includes(option)}
                          onClick={() => act({ type: 'option', option })}
                        >
                          {option}
                        </Chip>
                      ))}
                    </Tray>
                  )}
                </>
              )}
              {stage === 1 && type !== 'paragraph' && type !== 'date' && (
                <OptionList type={type} options={options} />
              )}
              {stage === 2 && (
                <>
                  <OptionList type={type} options={options} />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={required}
                    onClick={() => act({ type: 'required' })}
                    className={cn(
                      'group centre-text mt-3 ml-auto flex h-12 items-center gap-3 rounded-md px-2 text-base',
                      guide && !required && 'ob-guide',
                    )}
                  >
                    Required
                    <span
                      aria-hidden
                      className="flex h-6 w-10 items-center rounded-full bg-input p-0.5 transition-colors duration-200 group-aria-checked:bg-(--tool-strong)"
                    >
                      <span className="size-5 rounded-full bg-white transition-transform duration-200 ease-out group-aria-checked:translate-x-4" />
                    </span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    );
  },
});

function OptionList({
  type,
  options,
}: {
  type: Type;
  options: readonly string[];
}) {
  return (
    <ul aria-label="Options" data-outcome className="ob-outcome mt-3 text-base">
      {options.map((option, index) => (
        <li
          key={option}
          className="pg-rise centre-text flex min-h-10 items-center gap-3"
        >
          {type === 'select' ? (
            <span aria-hidden className="w-[1.125rem] text-center text-sm">
              {index + 1}
            </span>
          ) : (
            <span
              aria-hidden
              className={cn(
                'size-[1.125rem] border-2 border-(--tool)',
                type === 'radio' ? 'rounded-full' : 'rounded-[4px]',
              )}
            />
          )}
          {option}
        </li>
      ))}
    </ul>
  );
}
