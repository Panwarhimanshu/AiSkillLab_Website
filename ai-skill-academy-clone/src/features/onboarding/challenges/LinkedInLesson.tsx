import { Check, Plus } from 'lucide-react';
import {
  Avatar,
  Cover,
} from '@/features/playground/activities/LinkedInActivity';
import { Typed } from '@/features/playground/Text';
import { cn } from '@/lib/utils';
import { defineLesson } from '../challenge-types';
import type { Goal } from '../session';
import { Chip, Tray } from './parts';

/** `says` is how a choice reads in the headline. */
const directions = [
  { id: 'marketing', label: 'Marketing', says: 'Marketing Student' },
  { id: 'design', label: 'Design', says: 'Design Student' },
  { id: 'finance', label: 'Finance', says: 'Finance Student' },
  { id: 'any', label: 'Anything, really', says: 'Student' },
] as const;
const skills = [
  { id: 'content', label: 'Content creation', says: 'Content Creator' },
  { id: 'research', label: 'Research', says: 'Researcher' },
  { id: 'tv', label: 'Watching TV', says: '' },
  { id: 'video', label: 'Video editing', says: 'Video Editor' },
  { id: 'sheets', label: 'Spreadsheets', says: 'Spreadsheet User' },
  { id: 'present', label: 'Presenting', says: 'Presenter' },
] as const;
type SkillId = (typeof skills)[number]['id'];

const aims = [
  { id: 'please', label: 'Please hire me', says: 'Please Hire Me' },
  {
    id: 'internship',
    label: 'Find an internship',
    says: 'Seeking Internship Opportunities',
  },
  {
    id: 'first',
    label: 'Get a first job',
    says: 'Seeking an Entry-Level Role',
  },
  { id: 'clients', label: 'Find clients', says: 'Open to Freelance Projects' },
] as const;
type AimId = (typeof aims)[number]['id'];
const NEEDED = 2;

type State = {
  direction: (typeof directions)[number]['id'] | null;
  picked: readonly SkillId[];
  added: readonly SkillId[];
  /** Parts of the headline chosen in the last challenge. */
  uses: { direction: boolean; skill: SkillId | null; aim: AimId | null };
};
type Action =
  | { type: 'direction'; id: State['direction'] }
  | { type: 'pick'; id: SkillId }
  | { type: 'add' }
  | { type: 'use'; change: Partial<State['uses']> };

const says = <Id extends string>(
  list: readonly { id: Id; says: string }[],
  id: Id | null,
) => list.find((item) => item.id === id)?.says;

export function profileHeadline({ direction, uses }: State) {
  const parts = [
    uses.direction && says(directions, direction),
    says(skills, uses.skill),
    says(aims, uses.aim),
  ].filter(Boolean);
  return parts.join(' | ') || 'Student';
}

const aimsFor = (goal: Goal | null) =>
  goal === 'business'
    ? aims.filter(({ id }) => id !== 'internship')
    : aims.filter(({ id }) => id !== 'clients');

export const linkedInLesson = defineLesson<State, Action>({
  goals: ['job', 'studies', 'business', 'explore'],
  initial: {
    direction: null,
    picked: [],
    added: [],
    uses: { direction: false, skill: null, aim: null },
  },
  reduce: (state, action) => {
    switch (action.type) {
      case 'direction':
        return { ...state, direction: action.id };
      case 'pick':
        return {
          ...state,
          picked: state.picked.includes(action.id)
            ? state.picked.filter((id) => id !== action.id)
            : [...state.picked, action.id],
        };
      case 'add':
        return { ...state, added: state.picked };
      case 'use':
        return { ...state, uses: { ...state.uses, ...action.change } };
    }
  },
  challenges: [
    {
      title: 'Choose your professional direction.',
      task: 'Alex’s profile only says “Student”. Choose the field Alex should be known for.',
      brief: 'Give this profile a clear direction.',
      hint: 'Pick a field that somebody could search for.',
      check: ({ direction }) => {
        if (!direction) return 'Choose a field first. You can change it later.';
        if (direction === 'any')
          return '“Anything” is hard to search for. Choose one field to start with.';
        return true;
      },
      praise: 'A clear direction!',
      lesson: 'Naming a field helps the right people understand who you are.',
      skill: 'Chose a professional direction',
    },
    {
      title: 'Showcase your skills.',
      task: 'Select at least two skills Alex could use at work, then add them to the profile.',
      brief: 'Add two or more work skills.',
      hint: 'Choose things an employer would ask for. Then press “Add to profile”.',
      check: ({ picked, added }) => {
        if (!picked.length) return 'Select a skill to get started.';
        if (picked.includes('tv'))
          return 'Watching TV is a nice hobby. Leave it out and keep the work skills.';
        if (picked.length < NEEDED)
          return 'That’s a good one. Select at least one more.';
        if (picked.join() !== added.join())
          return 'Nearly there. Press “Add to profile” to put them on the page.';
        return true;
      },
      praise: 'Looking stronger!',
      lesson:
        'Specific skills say more than “hard-working”, and people can search for them.',
      skill: 'Added relevant skills',
    },
    {
      title: 'Build a stronger headline.',
      task: 'Combine the direction, one skill and a goal into one headline.',
      brief: 'Combine a direction, a skill and a goal.',
      hint: 'Use one part from each row. Say what Alex is looking for, politely.',
      check: ({ uses }) => {
        const gaps = [
          !uses.direction && 'the direction',
          !uses.skill && 'a skill',
          !uses.aim && 'a goal',
        ].filter(Boolean);
        if (gaps.length)
          return `Your headline still needs ${gaps.join(' and ')}.`;
        if (uses.aim === 'please')
          return '“Please hire me” sounds worried. Say what Alex is looking for.';
        return true;
      },
      praise: 'What a difference!',
      lesson:
        'In one line it says who Alex is, what Alex can do and what comes next.',
      skill: 'Wrote a clear headline',
    },
  ],
  View: ({ state, act, stage, goal, guided, result }) => {
    const { direction, picked, added, uses } = state;
    const guide = guided && !result;
    const shown =
      stage === 2
        ? profileHeadline(state)
        : (says(directions, direction) ?? 'Student');
    const fresh = picked.join() !== added.join();

    return (
      <div className="bg-white text-foreground">
        <Cover />
        <div className="relative px-4 pb-4 md:px-5">
          {/* The portrait picks its larger size from the container. */}
          <Avatar />
          <div className="flex items-baseline justify-between gap-3 pt-2 pl-[5.75rem] @md:pl-[7rem]">
            <p className="text-title text-xl leading-tight">Alex Rao</p>
            <p className="text-xs text-muted-foreground">Fictional profile</p>
          </div>
          <div
            data-outcome
            className="ob-outcome mt-7 min-h-[4.5rem] @md:mt-8 @md:min-h-[3.5rem]"
          >
            <p className="text-lg leading-snug @md:text-xl @md:leading-snug">
              <span className="sr-only">Headline: </span>
              <Typed
                text={shown}
                className={shown === 'Student' ? undefined : 'pg-changed'}
              />
            </p>
            {stage === 2 && shown !== 'Student' && (
              <p className="mt-2 text-sm text-muted-foreground">
                Before: Student
              </p>
            )}
          </div>
          {stage > 0 && (
            <p className="mt-1 flex min-h-8 flex-wrap items-center gap-2 text-sm text-body">
              Skills
              {added.length ? (
                skills
                  .filter(({ id }) => added.includes(id))
                  .map(({ id, label }) => (
                    <span
                      key={id}
                      className="pg-result centre-text rounded-full bg-(--tool-tint) px-3 py-0.5 text-(--tool-text)"
                    >
                      {label}
                    </span>
                  ))
              ) : (
                <span className="text-muted-foreground">None added yet</span>
              )}
            </p>
          )}
        </div>

        <div className="border-t border-(--tool-line) bg-(--tool-soft) p-3.5 md:p-5">
          {stage === 0 && (
            <Tray label="Field">
              {directions.map(({ id, label }) => (
                <Chip
                  key={id}
                  on={direction === id}
                  guide={guide && !direction && id !== 'any'}
                  onClick={() => act({ type: 'direction', id })}
                >
                  {label}
                </Chip>
              ))}
            </Tray>
          )}
          {stage === 1 && (
            <>
              <Tray label="Skills to choose from">
                {skills.map(({ id, label }) => (
                  <Chip
                    key={id}
                    on={picked.includes(id)}
                    onClick={() => act({ type: 'pick', id })}
                  >
                    {label}
                  </Chip>
                ))}
              </Tray>
              <button
                type="button"
                disabled={!fresh}
                onClick={() => act({ type: 'add' })}
                className={cn(
                  'pressable centre-text mt-3.5 flex h-12 items-center gap-2 rounded-full bg-(--tool-strong) px-5 text-ui font-bold text-white hover:bg-(--tool-text) disabled:bg-muted disabled:text-muted-foreground',
                  guide && fresh && picked.length >= NEEDED && 'ob-guide',
                )}
              >
                {fresh || !added.length ? (
                  <Plus aria-hidden className="size-4" strokeWidth={3} />
                ) : (
                  <Check aria-hidden className="size-4" strokeWidth={3} />
                )}
                {fresh || !added.length ? 'Add to profile' : 'Added to profile'}
              </button>
            </>
          )}
          {stage === 2 && (
            <div className="grid gap-3">
              <Tray label="Direction">
                <Chip
                  on={uses.direction}
                  guide={guide && !uses.direction}
                  onClick={() =>
                    act({ type: 'use', change: { direction: !uses.direction } })
                  }
                >
                  {says(directions, direction)}
                </Chip>
              </Tray>
              <Tray label="Skill">
                {skills
                  .filter(({ id }) => added.includes(id))
                  .map(({ id, says: text }) => (
                    <Chip
                      key={id}
                      on={uses.skill === id}
                      guide={guide && uses.direction && !uses.skill}
                      onClick={() =>
                        act({ type: 'use', change: { skill: id } })
                      }
                    >
                      {text}
                    </Chip>
                  ))}
              </Tray>
              <Tray label="Goal">
                {aimsFor(goal).map(({ id, label }) => (
                  <Chip
                    key={id}
                    on={uses.aim === id}
                    onClick={() => act({ type: 'use', change: { aim: id } })}
                  >
                    {label}
                  </Chip>
                ))}
              </Tray>
            </div>
          )}
        </div>
      </div>
    );
  },
});
