import type { ToolId } from '@/features/playground/tools';
import type { AnyLesson, Stage } from './challenge-types';
import { lessons } from './challenges/lessons';

type Activity = {
  /** Which of the tool's three challenges it uses. */
  stage: Stage;
  /** Work already on the page, so there is only one thing left to do. */
  start: object;
  title: string;
  task: string;
  success: string;
};

/** The one short activity for each tool in guest onboarding. */
const activities: Record<ToolId, Activity> = {
  'chatgpt-fundamentals': {
    stage: 1,
    start: {},
    title: 'Improve this prompt.',
    task: 'Choose who the email is for, what it asks and how it sounds.',
    success: 'You just improved your first AI prompt.',
  },
  'google-sheets': {
    stage: 1,
    start: { range: { from: 2, to: 4 } },
    title: 'Calculate your total.',
    task: 'Press the function that adds your three expenses together.',
    success: 'You just used your first SUM formula.',
  },
  canva: {
    stage: 1,
    start: { page: 0 },
    title: 'Make this poster stand out.',
    task: 'Choose a font, a bigger size and a text colour.',
    success: 'You just designed your first poster.',
  },
  gmail: {
    stage: 1,
    start: { subject: 'Question about course entry requirements' },
    title: 'Make this email professional.',
    task: 'Choose a better way to say each underlined part.',
    success: 'You just wrote a professional email.',
  },
  linkedin: {
    stage: 2,
    start: {
      direction: 'marketing',
      picked: ['content', 'research'],
      added: ['content', 'research'],
    },
    title: 'Improve this headline.',
    task: 'Combine a direction, a skill and a goal.',
    success: 'You just wrote a stronger profile headline.',
  },
  'google-forms': {
    stage: 1,
    start: { question: 'Which workshop would you like to attend?' },
    title: 'Create a multiple-choice question.',
    task: 'Choose a type that allows one answer, then add three options.',
    success: 'You just created your first multiple-choice question.',
  },
};

/** The activity with its tool set up, ready for ChallengeScreen. */
export function activityFor(tool: ToolId) {
  const { stage, start, ...words } = activities[tool];
  const lesson: AnyLesson = {
    ...lessons[tool],
    initial: { ...(lessons[tool].initial as object), ...start },
  };
  return { lesson, stage, ...words };
}
