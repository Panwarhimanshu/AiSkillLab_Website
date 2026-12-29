import { Eye, PencilLine, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { click, defineActivity } from '../activity';

const QUESTION = 'Which workshop would you like to attend?';
/** Options after the first three are plain, so nobody is stuck for ideas. */
const suggestions = [
  'AI Fundamentals',
  'Digital Productivity',
  'Creative Design',
  'Another workshop',
];
const START = 2;
const NEEDED = 3;

const types = [
  { id: 'radio', label: 'Multiple choice' },
  { id: 'checkbox', label: 'Checkboxes' },
  { id: 'select', label: 'Drop-down' },
] as const;
type Type = (typeof types)[number]['id'];

type State = {
  question: string;
  type: Type;
  count: number;
  required: boolean;
  preview: boolean;
  /** Options picked while previewing. */
  answers: readonly number[];
};
type Action =
  | { type: 'question'; text: string }
  | { type: 'kind'; kind: Type }
  | { type: 'add' }
  | { type: 'required' }
  | { type: 'preview' }
  | { type: 'answer'; option: number };

export const formsActivity = defineActivity<State, Action>({
  initial: {
    question: QUESTION,
    type: 'radio',
    count: START,
    required: false,
    preview: false,
    answers: [],
  },
  reduce: (state, action) => {
    switch (action.type) {
      case 'question':
        return { ...state, question: action.text };
      case 'kind':
        return { ...state, type: action.kind, answers: [] };
      case 'add':
        return {
          ...state,
          count: Math.min(state.count + 1, suggestions.length),
        };
      case 'required':
        return { ...state, required: !state.required };
      case 'preview':
        return { ...state, preview: !state.preview, answers: [] };
      case 'answer': {
        const { answers, type } = state;
        const { option } = action;
        if (type !== 'checkbox') return { ...state, answers: [option] };
        return {
          ...state,
          answers: answers.includes(option)
            ? answers.filter((answer) => answer !== option)
            : [...answers, option],
        };
      }
    }
  },
  isComplete: ({ preview, count, question }) =>
    preview && count >= NEEDED && question.trim() !== '',
  instruction: ({ preview, count, question }) => {
    if (count < NEEDED) {
      return preview
        ? 'It needs one more option. Go back and edit.'
        : 'Add an option to this form.';
    }
    if (!question.trim()) return 'Write a question first.';
    return preview
      ? 'This is what people will see.'
      : 'Now preview the finished form.';
  },
  script: [
    ...click<Action>(2300, 'add', { type: 'add' }),
    ...click<Action>(4100, 'required', { type: 'required' }),
    ...click<Action>(6000, 'preview', { type: 'preview' }),
    ...click<Action>(8200, 'answer-0', { type: 'answer', option: 0 }),
  ],
  duration: 11000,
  View: ({ state, act }) => {
    const { question, type, count, required, preview, answers } = state;
    const options = suggestions.slice(0, count);
    const EyeOrPencil = preview ? PencilLine : Eye;

    return (
      <div className="flex h-full flex-col bg-(--tool-soft) text-foreground">
        <div className="flex items-center justify-between gap-2 bg-(--tool-strong) py-1.5 pr-2 pl-4 text-white @md:pl-5">
          <p className="text-title text-base whitespace-nowrap @max-xs:text-sm @md:text-lg">
            Workshop Registration
          </p>
          <button
            type="button"
            data-demo="preview"
            onClick={() => act({ type: 'preview' })}
            className="centre-text pressable flex h-11 items-center gap-1.5 rounded-full bg-(--tool-text) px-4 text-ui font-bold hover:bg-[#3b1f7a] focus-visible:outline-white"
          >
            <EyeOrPencil aria-hidden className="size-4" />
            {preview ? 'Edit' : 'Preview'}
          </button>
        </div>

        <div className="min-h-0 flex-1 p-2.5 @md:p-4">
          {preview ? (
            <fieldset
              key="preview"
              className="pg-flip h-full rounded-lg bg-white px-4 pt-3 @md:px-6 @md:pt-5"
            >
              <legend className="sr-only">{question}</legend>
              <p
                aria-hidden
                className="text-title text-lg leading-snug wrap-anywhere @md:text-xl"
              >
                {question}
                {required && (
                  <span className="text-[#b42318]">{'\u00a0*'}</span>
                )}
              </p>
              {type === 'select' ? (
                <select
                  aria-label={question}
                  value={answers[0] ?? ''}
                  onChange={(event) =>
                    act({ type: 'answer', option: Number(event.target.value) })
                  }
                  className="centre-text mt-4 h-11 w-full rounded-md border border-input bg-white px-3"
                >
                  <option value="" disabled>
                    Choose
                  </option>
                  {options.map((option, index) => (
                    <option key={option} value={index}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="mt-2 @md:mt-3">
                  {options.map((option, index) => (
                    <label
                      key={option}
                      style={{ animationDelay: `${80 + index * 50}ms` }}
                      className="centre-text pg-rise flex h-11 cursor-pointer items-center gap-3 @md:text-lg"
                    >
                      <input
                        type={type}
                        name="playground-form"
                        data-demo={`answer-${index}`}
                        checked={answers.includes(index)}
                        onChange={() => act({ type: 'answer', option: index })}
                        className="size-5 accent-(--tool-strong)"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              )}
              <p className="mt-2 text-sm text-body @md:mt-3">
                {required ? '* Required. ' : ''}Preview only. Nothing is sent.
              </p>
            </fieldset>
          ) : (
            <div
              key="edit"
              className="pg-flip flex h-full flex-col rounded-lg bg-white px-3 pt-2.5 @md:px-5 @md:pt-4"
            >
              <div className="grid gap-2 @md:grid-cols-[minmax(0,1fr)_auto]">
                <input
                  aria-label="Question"
                  autoComplete="off"
                  maxLength={60}
                  value={question}
                  onChange={(event) =>
                    act({ type: 'question', text: event.target.value })
                  }
                  className="centre-text h-11 min-w-0 rounded-t-md border-b-2 border-(--tool) bg-(--tool-soft) px-2 text-sm font-normal text-ellipsis @md:px-3 @md:text-ui outline-offset-0"
                />
                <select
                  aria-label="Question type"
                  value={type}
                  onChange={(event) =>
                    act({ type: 'kind', kind: event.target.value as Type })
                  }
                  className="centre-text h-11 rounded-md border border-input bg-white px-2.5 text-ui"
                >
                  {types.map(({ id, label }) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <ul className="mt-1.5 text-ui @md:mt-2.5 @md:text-base">
                {options.map((option, index) => (
                  <li
                    key={option}
                    className={cn(
                      'centre-text flex h-9 items-center gap-3 px-1',
                      index >= START && 'pg-rise',
                    )}
                  >
                    {type === 'select' ? (
                      <span
                        aria-hidden
                        className="w-[1.125rem] text-center text-sm text-body"
                      >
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
              {count < suggestions.length && (
                <button
                  type="button"
                  data-demo="add"
                  onClick={() => act({ type: 'add' })}
                  className="centre-text pressable -ml-1 flex h-11 w-fit items-center gap-2 rounded-md px-2 text-ui font-bold text-(--tool-text) hover:bg-(--tool-soft)"
                >
                  <Plus aria-hidden className="size-4" strokeWidth={2.75} />
                  Add option
                </button>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={required}
                onClick={() => act({ type: 'required' })}
                className="group centre-text mt-auto flex h-12 w-full items-center justify-end gap-3 border-t border-border text-ui font-normal"
              >
                Required
                <span
                  aria-hidden
                  data-demo="required"
                  className="flex h-6 w-10 items-center rounded-full bg-input p-0.5 transition-colors duration-200 group-aria-checked:bg-(--tool-strong)"
                >
                  <span className="size-5 rounded-full bg-white transition-transform duration-200 ease-out group-aria-checked:translate-x-4" />
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  },
});
