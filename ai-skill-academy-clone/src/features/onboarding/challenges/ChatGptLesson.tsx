import { Fragment } from 'react';
import { CourseIcon } from '@/components/icons/CourseIcon';
import { ChatGptScene } from '@/features/demo/chatgpt/ChatGptScene';
import { Typed } from '@/features/playground/Text';
import { cn } from '@/lib/utils';
import { defineLesson } from '../challenge-types';
import type { Goal } from '../session';
import { Chip, Tray } from './parts';

/** Who is writing, and to whom, for each kind of goal. */
const situations = {
  study: {
    who: 'I am a student applying to a university.',
    recipient: 'the admissions office',
    reply: 'Dear Admissions Office,',
    about: 'As an applicant to your university,',
    plan: 'I am applying to your university',
  },
  job: {
    who: 'I am a graduate applying for an internship.',
    recipient: 'the hiring team',
    reply: 'Dear Hiring Team,',
    about: 'As an applicant for your internship,',
    plan: 'I am applying for your internship',
  },
  business: {
    who: 'I run a small shop and am applying for a grant.',
    recipient: 'the grants office',
    reply: 'Dear Grants Office,',
    about: 'As a shop owner applying for your grant,',
    plan: 'I run a small shop and am applying for your grant',
  },
};
const situationFor = (goal: Goal | null) =>
  goal === 'job'
    ? situations.job
    : goal === 'business'
      ? situations.business
      : situations.study;

type Fact = 'who' | 'vague' | 'random';
const purposes = [
  { id: 'deadline', label: 'Ask for the application deadline' },
  { id: 'hello', label: 'Say something nice' },
] as const;
const tones = [
  { id: 'polite', label: 'Polite' },
  { id: 'angry', label: 'Angry' },
] as const;
const missing = [
  { id: 'length', label: 'How long each programme lasts' },
  { id: 'fees', label: 'The tuition fee for each programme' },
  { id: 'names', label: 'The name of each university' },
] as const;

type State = {
  facts: readonly Fact[];
  recipient: 'office' | 'friend' | null;
  purpose: (typeof purposes)[number]['id'] | null;
  tone: (typeof tones)[number]['id'] | null;
  evidence: (typeof missing)[number]['id'] | null;
};
type Action =
  { type: 'fact'; id: Fact } | { type: 'set'; change: Partial<State> };

export const chatGptLesson = defineLesson<State, Action>({
  goals: ['studies', 'job', 'productivity', 'business'],
  initial: {
    facts: [],
    recipient: null,
    purpose: null,
    tone: null,
    evidence: null,
  },
  reduce: (state, action) =>
    action.type === 'set'
      ? { ...state, ...action.change }
      : {
          ...state,
          facts: state.facts.includes(action.id)
            ? state.facts.filter((id) => id !== action.id)
            : [...state.facts, action.id],
        },
  challenges: [
    {
      title: 'Give AI some context.',
      task: '“Write an email” could mean anything. Add a sentence that tells AI about your situation.',
      brief: 'Improve this prompt with useful context.',
      hint: 'AI knows nothing about you. Add the sentence that says who you are and what you’re doing.',
      check: ({ facts }) => {
        if (!facts.length)
          return 'The prompt hasn’t changed yet. Add something AI should know.';
        if (facts.includes('random'))
          return 'Your favourite colour won’t help with this email. Keep only what matters.';
        if (!facts.includes('who'))
          return '“Make it really good” doesn’t tell AI anything about you. What’s your situation?';
        if (facts.includes('vague'))
          return 'Good context. Now take out “Make it really good”. It doesn’t add anything.';
        return true;
      },
      praise: 'Much clearer!',
      lesson:
        'Now the reply is about you. Context turns a general answer into a useful one.',
      skill: 'Gave AI useful context',
    },
    {
      title: 'Make your request specific.',
      task: 'Choose who the email is for, what it should ask and how it should sound.',
      brief: 'Complete the prompt.',
      hint: 'You need an application deadline. Who would know it, and how would you ask them?',
      check: ({ recipient, purpose, tone }) => {
        const gaps = [
          !recipient && 'a recipient',
          !purpose && 'a purpose',
          !tone && 'a tone',
        ].filter(Boolean);
        if (gaps.length)
          return `Your prompt still needs ${gaps.join(' and ').replace(/ and (?=.* and )/, ', ')}.`;
        if (recipient !== 'office')
          return 'Your best friend probably doesn’t know the deadline. Who would?';
        if (purpose !== 'deadline')
          return 'The email should ask for something. What do you need to find out?';
        if (tone !== 'polite')
          return 'An angry email rarely gets a quick answer. Try another tone.';
        return true;
      },
      praise: 'That’s a strong prompt!',
      lesson: 'Recipient, purpose and tone leave AI very little to guess.',
      skill: 'Wrote a specific request',
    },
    {
      title: 'Check before you trust.',
      task: 'AI compared two programmes and sounds sure. Look at the listings. What’s missing before you can agree?',
      brief: 'What’s missing before you can trust this answer?',
      hint: 'The claim is about cost. Does either listing say what the programme costs?',
      check: ({ evidence }) => {
        if (!evidence) return 'Choose what you’d need to know first.';
        if (evidence === 'fees') return true;
        if (evidence === 'length')
          return 'The listings already give the length. It says nothing about the price.';
        return 'Names wouldn’t tell you the price. What does “costs less” depend on?';
      },
      praise: 'Well spotted!',
      lesson:
        'A shorter programme can still cost more. Without both tuition fees, nobody can say which is cheaper.',
      skill: 'Checked an AI answer against the facts',
    },
  ],
  View: ({ state, act, stage, goal, guided, result }) => {
    const situation = situationFor(goal);
    const set = (change: Partial<State>) => act({ type: 'set', change });

    if (stage === 2) {
      return (
        <div className="bg-white p-4 md:p-6">
          <ChatGptScene
            phase={
              result === 'right'
                ? 'correct'
                : result === 'wrong'
                  ? 'wrong'
                  : 'question'
            }
            prompt="Which programme costs less?"
            step={Infinity}
          />
          <Tray label="What’s missing?" className="mt-5">
            {missing.map(({ id, label }) => (
              <Chip
                key={id}
                on={state.evidence === id}
                onClick={() => set({ evidence: id })}
              >
                {label}
              </Chip>
            ))}
          </Tray>
        </div>
      );
    }

    const facts: { id: Fact; label: string }[] = [
      { id: 'vague', label: 'Make it really good.' },
      { id: 'who', label: situation.who },
      { id: 'random', label: 'My favourite colour is blue.' },
    ];
    const known = facts.filter(({ id }) => state.facts.includes(id));
    const added = (text: string) => (
      <mark
        key={text}
        className="pg-rise bg-transparent text-white underline decoration-white/60 decoration-2 underline-offset-4"
      >
        {text}
      </mark>
    );
    const gap = (label: string) => (
      <span className="centre-text mx-0.5 inline-block rounded-md border-[1.5px] border-dashed border-white/70 px-2 leading-none">
        {label}
      </span>
    );
    const whoAdded = state.facts.includes('who');
    const { recipient, purpose, tone } = state;

    const reply =
      stage === 0
        ? whoAdded
          ? `Hello,\n${situation.plan}. Could you help me with my application?`
          : 'Hello,\nI am writing to you about something. Let me know what you think.'
        : !recipient || !purpose || !tone
          ? 'I can write this once I know who it’s for, what it’s about and how it should sound.'
          : [
              recipient === 'office' ? situation.reply : 'Hey you,',
              purpose === 'deadline'
                ? tone === 'polite'
                  ? `${situation.about} could you please tell me the application deadline?`
                  : 'Why is the application deadline so hard to find?!'
                : tone === 'polite'
                  ? 'I hope you have a lovely day.'
                  : 'Have a nice day. Or don’t.',
              tone === 'polite' ? 'Thank you for your time.\nAlex' : 'Alex',
            ].join('\n');

    return (
      <div className="bg-(--tool-soft) p-3.5 md:p-5">
        <p
          data-outcome
          className="ob-outcome ml-auto w-fit max-w-[94%] rounded-[1.125rem] rounded-br-[0.25rem] bg-(--tool-strong) px-4 pt-3 pb-2 text-base leading-snug text-white md:max-w-[86%]"
        >
          <span className="sr-only">Your prompt: </span>
          {stage === 0 ? (
            <>
              Write an email.
              {known.map(({ id, label }) => (
                <Fragment key={id}> {added(label)}</Fragment>
              ))}
            </>
          ) : (
            <>
              Write{' '}
              {tone
                ? added(tone === 'polite' ? 'a polite' : 'an angry')
                : gap('tone')}{' '}
              email to{' '}
              {recipient
                ? added(
                    recipient === 'office'
                      ? situation.recipient
                      : 'my best friend',
                  )
                : gap('recipient')}{' '}
              {purpose
                ? added(
                    purpose === 'deadline'
                      ? 'asking for the application deadline'
                      : 'saying something nice',
                  )
                : gap('purpose')}
              . {situation.who}
            </>
          )}
        </p>
        <div className="mt-3.5 flex min-h-[8.5rem] gap-2.5 md:min-h-[7.5rem]">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white">
            <CourseIcon id="chatgpt-fundamentals" className="size-5" />
          </span>
          <div className="min-w-0 pt-1">
            <p className="text-xs text-(--tool-text)">Sample reply</p>
            <p className="mt-0.5 text-ui leading-snug text-foreground md:text-base md:leading-snug">
              <Typed text={reply} delay={120} />
            </p>
          </div>
        </div>
        <div
          className={cn(
            '-mx-3.5 -mb-3.5 border-t border-(--tool-line) bg-white p-3.5 md:-mx-5 md:-mb-5 md:p-5',
            stage === 1 && 'grid gap-3 md:grid-cols-[1fr_1.35fr_0.8fr]',
          )}
        >
          {stage === 0 ? (
            <Tray label="Add to your prompt">
              {facts.map(({ id, label }) => (
                <Chip
                  key={id}
                  plus
                  on={state.facts.includes(id)}
                  guide={guided && id === 'who' && !result}
                  onClick={() => act({ type: 'fact', id })}
                >
                  {label}
                </Chip>
              ))}
            </Tray>
          ) : (
            <>
              <Tray label="Recipient">
                {(['friend', 'office'] as const).map((id) => (
                  <Chip
                    key={id}
                    on={recipient === id}
                    guide={guided && !recipient && !result}
                    onClick={() => set({ recipient: id })}
                  >
                    {id === 'friend'
                      ? 'My best friend'
                      : situation.recipient.replace('the', 'The')}
                  </Chip>
                ))}
              </Tray>
              <Tray label="Purpose">
                {purposes.map(({ id, label }) => (
                  <Chip
                    key={id}
                    on={purpose === id}
                    guide={guided && !!recipient && !purpose && !result}
                    onClick={() => set({ purpose: id })}
                  >
                    {label}
                  </Chip>
                ))}
              </Tray>
              <Tray label="Tone">
                {tones.map(({ id, label }) => (
                  <Chip
                    key={id}
                    on={tone === id}
                    guide={guided && !!purpose && !tone && !result}
                    onClick={() => set({ tone: id })}
                  >
                    {label}
                  </Chip>
                ))}
              </Tray>
            </>
          )}
        </div>
      </div>
    );
  },
});
