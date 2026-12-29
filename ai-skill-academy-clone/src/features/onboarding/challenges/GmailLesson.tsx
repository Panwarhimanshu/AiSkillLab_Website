import { Check, Eye, PencilLine } from 'lucide-react';
import { Typed } from '@/features/playground/Text';
import { cn } from '@/lib/utils';
import { defineLesson } from '../challenge-types';
import type { Goal } from '../session';
import { Chip, Tray } from './parts';

type Email = {
  to: string;
  subjects: readonly string[];
  /** Words that name what the email is about. */
  topic: RegExp;
  example: string;
  request: { weak: string; good: string; bad: string };
};

const emails: Record<'study' | 'job' | 'business', Email> = {
  study: {
    to: 'Admissions Team',
    subjects: [
      'hello',
      'Question about course entry requirements',
      'PLEASE READ!!!',
    ],
    topic: /course|entry|requirement|admission|appl|programme|program/i,
    example: 'courses',
    request: {
      weak: 'tell me about ur courses',
      good: 'Could you please send me the entry requirements for your design courses?',
      bad: 'Send me everything about your courses.',
    },
  },
  job: {
    to: 'Hiring Team',
    subjects: [
      'hello',
      'Question about the marketing internship',
      'PLEASE READ!!!',
    ],
    topic: /intern|job|role|position|appl|vacanc|career/i,
    example: 'the internship',
    request: {
      weak: 'is the internship thing still open',
      good: 'Could you please tell me whether the marketing internship is still open?',
      bad: 'Give me the internship.',
    },
  },
  business: {
    to: 'Print Shop',
    subjects: ['hello', 'Price request for 200 flyers', 'PLEASE READ!!!'],
    topic: /price|quote|quotation|flyer|print|order|cost/i,
    example: 'the flyers',
    request: {
      weak: 'how much 4 flyers',
      good: 'Could you please send me a price for printing 200 colour flyers?',
      bad: 'I want cheap flyers.',
    },
  },
};
const emailFor = (goal: Goal | null) =>
  goal === 'job'
    ? emails.job
    : goal === 'business'
      ? emails.business
      : emails.study;

const phrases = ['greeting', 'request', 'timing'] as const;
type Phrase = (typeof phrases)[number];
type Pick = 'good' | 'bad' | null;
const wording = (email: Email, phrase: Phrase) =>
  ({
    greeting: { weak: 'heyy', good: `Dear ${email.to},`, bad: 'Yo team!' },
    request: email.request,
    timing: {
      weak: 'need it asap',
      good: 'If possible, I would like to hear from you by Friday.',
      bad: 'Reply today or else.',
    },
  })[phrase];

const closings = [
  { id: 'love', label: 'Lots of love, Alex', text: 'Lots of love,\nAlex' },
  {
    id: 'kind',
    label: 'Kind regards, Alex Rao',
    text: 'Thank you for your help.\nKind regards,\nAlex Rao',
  },
  { id: 'none', label: 'Sent from my phone', text: 'Sent from my phone' },
] as const;

const START = 'need information';
type State = {
  subject: string;
  open: Phrase;
  picks: Record<Phrase, Pick>;
  closing: (typeof closings)[number]['id'] | null;
  reviewed: boolean;
};
type Action =
  | { type: 'subject'; text: string }
  | { type: 'open'; phrase: Phrase }
  | { type: 'pick'; pick: 'good' | 'bad' }
  | { type: 'closing'; id: State['closing'] }
  | { type: 'review' };

/** Objective signs of a clear subject. Any wording that has them is fine. */
export function checkSubject(text: string, topic: RegExp, example: string) {
  const subject = text.trim();
  if (!subject) return 'An email without a subject is easy to miss. Write one.';
  if (subject.toLowerCase() === START)
    return '“Need information” could be about anything. Say what it’s about.';
  if (/!!|^[^a-z]{8,}$/.test(subject))
    return 'Capitals and exclamation marks look like spam. Say it calmly.';
  if (!topic.test(subject))
    return `The reader can’t tell what this is about. Mention ${example}.`;
  if (subject.split(/\s+/).length < 3)
    return 'Nearly there. Add a word or two about what you need.';
  if (subject.length > 60)
    return 'That’s long, and phones will cut it off. Keep it under 60 letters.';
  return true;
}

export const gmailLesson = defineLesson<State, Action>({
  goals: ['job', 'studies', 'productivity', 'business'],
  initial: {
    subject: START,
    open: 'greeting',
    picks: { greeting: null, request: null, timing: null },
    closing: null,
    reviewed: false,
  },
  reduce: (state, action) => {
    switch (action.type) {
      case 'subject':
        return { ...state, subject: action.text };
      case 'open':
        return { ...state, open: action.phrase };
      case 'pick': {
        const picks = { ...state.picks, [state.open]: action.pick };
        return {
          ...state,
          picks,
          // On to the next weak phrase. Stay if there is none.
          open: phrases.find((phrase) => !picks[phrase]) ?? state.open,
        };
      }
      case 'closing':
        return { ...state, closing: action.id, reviewed: false };
      case 'review':
        return { ...state, reviewed: !state.reviewed };
    }
  },
  challenges: [
    {
      title: 'Write a clear subject.',
      task: 'This subject could be about anything. Type a better one, or start from a suggestion.',
      brief: 'Rewrite the subject line.',
      hint: 'Imagine seeing only the subject. Would you know what the sender wants?',
      check: ({ subject }, goal) => {
        const { topic, example } = emailFor(goal);
        return checkSubject(subject, topic, example);
      },
      praise: 'Clear at a glance!',
      lesson: 'A subject that names the topic tells the reader why to open it.',
      skill: 'Wrote a clear subject line',
    },
    {
      title: 'Make your message professional.',
      task: 'Press each underlined part of the email, then choose a better way to say it.',
      brief: 'Rewrite the three underlined parts.',
      hint: 'Greet people by name or team, ask politely, and give a real date.',
      check: ({ picks }) => {
        const left = phrases.filter((phrase) => !picks[phrase]).length;
        if (left === 3) return 'Start with the greeting. Press “heyy”.';
        if (left)
          return `Good progress. ${left === 1 ? 'One part still needs' : 'Two parts still need'} rewriting.`;
        if (picks.greeting === 'bad')
          return '“Yo team!” is fine for friends. Try a more formal greeting.';
        if (picks.request === 'bad')
          return 'That sounds like an order. Ask politely, and say exactly what you need.';
        if (picks.timing === 'bad')
          return 'That sounds like a threat. Give a date without the pressure.';
        return true;
      },
      praise: 'That sounds professional!',
      lesson:
        'A greeting, one clear request and a date make it easy to say yes.',
      skill: 'Made a message professional',
    },
    {
      title: 'Finish your email.',
      task: 'Choose a closing, then press Review and read the whole email once.',
      brief: 'Add a closing, then review the email.',
      hint: 'You don’t know this person yet. Thank them, then sign with your full name.',
      check: ({ closing, reviewed }) => {
        if (!closing) return 'The email ends suddenly. Add a closing.';
        if (closing === 'love')
          return 'That’s for friends and family. Choose something more formal.';
        if (closing === 'none')
          return 'The reader needs to know who you are. End with your name.';
        if (!reviewed)
          return 'One last thing: press Review and read it through.';
        return true;
      },
      praise: 'Ready to send!',
      lesson:
        'A minute of reading catches most mistakes. This is practice, so nothing was sent.',
      skill: 'Closed and reviewed an email',
    },
  ],
  View: ({ state, act, stage, goal, guided, result }) => {
    const email = emailFor(goal);
    const reading = stage === 2 && state.reviewed;
    const closing = closings.find(({ id }) => id === state.closing);
    const guide = guided && !result;

    const phrase = (id: Phrase) => {
      const pick = state.picks[id];
      const text = wording(email, id)[pick ?? 'weak'];
      if (stage !== 1) {
        // Later the email is finished; earlier it is still a rough draft.
        return <span>{text}</span>;
      }
      return (
        <button
          type="button"
          aria-pressed={state.open === id}
          aria-label={`Rewrite: ${text}`}
          onClick={() => act({ type: 'open', phrase: id })}
          className={cn(
            'inline rounded-sm px-1 py-1 text-left underline decoration-2 underline-offset-4 aria-pressed:bg-(--tool-tint)',
            pick
              ? 'decoration-(--tool-line)'
              : 'decoration-(--tool) decoration-wavy',
            guide && !pick && state.open === id && 'ob-guide',
          )}
        >
          <Typed text={text} />
        </button>
      );
    };

    return (
      <div className="bg-white text-base leading-snug text-foreground">
        <div className="flex items-center justify-between bg-(--tool-soft) py-1.5 pr-2 pl-4 md:pl-5">
          <p className="centre-text text-sm font-bold">
            {reading ? 'Your finished email' : 'New message'}
          </p>
          {stage === 2 ? (
            <button
              type="button"
              onClick={() => act({ type: 'review' })}
              className={cn(
                'pressable centre-text flex h-11 items-center gap-2 rounded-full bg-(--tool-strong) px-4 text-ui font-bold text-white hover:bg-(--tool-text)',
                guide && closing?.id === 'kind' && !reading && 'ob-guide',
              )}
            >
              {reading ? (
                <PencilLine aria-hidden className="size-4" />
              ) : (
                <Eye aria-hidden className="size-4" />
              )}
              {reading ? 'Edit' : 'Review'}
            </button>
          ) : (
            <span className="h-11" />
          )}
        </div>
        <div className="px-4 md:px-5">
          <p className="centre-text flex h-11 items-center gap-2 border-b border-border">
            <span className="text-sm text-muted-foreground">To</span>
            <span className="rounded-full border border-border px-3 pt-1 text-sm">
              {email.to}
            </span>
          </p>
          {stage === 0 ? (
            <label className="flex items-center gap-2 border-b-2 border-(--tool) py-1">
              <span className="centre-text text-sm text-muted-foreground">
                Subject
              </span>
              <input
                value={state.subject}
                maxLength={90}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(event) =>
                  act({ type: 'subject', text: event.target.value })
                }
                className={cn(
                  'centre-text h-11 min-w-0 flex-1 rounded-sm bg-(--tool-soft) px-2 font-bold outline-offset-0',
                  guide && state.subject === START && 'ob-guide',
                )}
              />
            </label>
          ) : (
            <p className="centre-text flex min-h-11 items-center border-b border-border py-1 font-bold">
              <span className="sr-only">Subject: </span>
              {state.subject}
            </p>
          )}
        </div>
        <div className="grid min-h-[9rem] content-start gap-1.5 px-3 py-3 md:px-4">
          <p className="px-1">{phrase('greeting')}</p>
          <p className="px-1">{phrase('request')}</p>
          <p className="px-1">{phrase('timing')}</p>
          {stage === 2 && closing && (
            <p className="mt-1 px-1 whitespace-pre-line">
              <Typed text={closing.text} />
            </p>
          )}
        </div>
        {reading ? (
          <ul className="flex flex-wrap gap-x-6 gap-y-1 border-t border-border bg-(--tool-soft) px-4 py-3 text-ui md:px-5">
            {['Clear subject', 'Polite request', 'Full name'].map((item) => (
              <li key={item} className="centre-text flex items-center gap-2">
                <Check
                  aria-hidden
                  strokeWidth={3}
                  className="size-4 text-(--tool-strong)"
                />
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <div className="border-t border-border p-3.5 md:p-5">
            {stage === 0 && (
              <Tray label="Suggestions">
                {email.subjects.map((text) => (
                  <Chip
                    key={text}
                    on={state.subject === text}
                    onClick={() => act({ type: 'subject', text })}
                  >
                    {text}
                  </Chip>
                ))}
              </Tray>
            )}
            {stage === 1 && (
              <Tray label={`Instead of “${wording(email, state.open).weak}”`}>
                {(['bad', 'good'] as const).map((pick) => (
                  <Chip
                    key={`${state.open}-${pick}`}
                    on={state.picks[state.open] === pick}
                    onClick={() => act({ type: 'pick', pick })}
                  >
                    {wording(email, state.open)[pick]}
                  </Chip>
                ))}
              </Tray>
            )}
            {stage === 2 && (
              <Tray label="Closing">
                {closings.map(({ id, label }) => (
                  <Chip
                    key={id}
                    on={state.closing === id}
                    guide={guide && !state.closing}
                    onClick={() => act({ type: 'closing', id })}
                  >
                    {label}
                  </Chip>
                ))}
              </Tray>
            )}
          </div>
        )}
      </div>
    );
  },
});
