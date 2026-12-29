import { ArrowRight, Lightbulb } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CourseIcon } from '@/components/icons/CourseIcon';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import type { ToolId } from '@/features/playground/tools';
import type { AnyLesson, Stage } from './challenge-types';
import { Screen, type Feedback } from './Screen';

const text = copy.onboarding;
const nudges = ['Not quite yet.', 'Almost there!', 'Good try!'];

/**
 * One hands-on task. The guest works in the tool, asks for a check and gets a
 * reason either way. Nothing here completes a task on the guest's behalf.
 */
export function ChallengeScreen({
  tool,
  lesson,
  stage,
  title,
  task,
  success,
  work,
  solved,
  before,
  after,
  onWork,
  onSolve,
  onContinue,
}: {
  tool: ToolId;
  lesson: AnyLesson;
  stage: Stage;
  title: string;
  task: string;
  /** What the guest has just done, shown when it is right. */
  success: string;
  work: unknown;
  solved: boolean;
  /** Quieter action beside the main one, until the task is right and after. */
  before: ReactNode;
  after: ReactNode;
  onWork: (change: (work: unknown) => unknown) => void;
  onSolve: () => void;
  onContinue: () => void;
}) {
  const challenge = lesson.challenges[stage];
  const stateOf = (value: unknown) => ({
    ...(lesson.initial as object),
    ...(value as object | null),
  });
  const state = stateOf(work);

  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<true | string | null>(() =>
    // Coming back to a finished task shows it finished.
    solved && challenge.check(state, null) === true ? true : null,
  );
  /** Asking for the hint also marks the controls to use. */
  const [hinted, setHinted] = useState(false);

  // On small screens the feedback can cover what the guest just made.
  const workspace = useRef<HTMLDivElement>(null);
  const right = result === true;
  useEffect(() => {
    if (!right) return;
    workspace.current
      ?.querySelector('[data-outcome]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [right]);

  const act = (action: unknown) => {
    setResult(null);
    onWork((value) => lesson.reduce(stateOf(value), action));
  };
  const submit = () => {
    if (result === true) return onContinue();
    if (result !== null) return setResult(null);
    const checked = challenge.check(state, null);
    setResult(checked);
    if (checked === true) onSolve();
    else setTries(tries + 1);
  };

  const feedback: Feedback | null =
    result === null
      ? null
      : result === true
        ? { right: true, title: text.success, text: success }
        : {
            right: false,
            title: nudges[(tries - 1) % nudges.length]!,
            text: result,
          };
  const { View } = lesson;

  return (
    <Screen
      wide
      title={title}
      support={task}
      above={
        <p className="mb-2 flex items-center justify-center gap-2.5 text-ui text-body">
          <CourseIcon id={tool} className="size-8" />
          <span className="centre-text">
            {copy.playground.tools[tool].name}
          </span>
        </p>
      }
      feedback={feedback}
      onSubmit={submit}
      actions={
        <>
          {right ? after : before}
          <Button
            type="submit"
            size="cta"
            className="ob-main"
            // The second half of a double click must not press what comes next.
            onClick={(event) => {
              if (event.detail > 1) event.preventDefault();
            }}
          >
            {result === null ? text.check : right ? text.start : text.tryAgain}
            {right && <ArrowRight aria-hidden />}
          </Button>
        </>
      }
    >
      <div
        ref={workspace}
        role="group"
        aria-label={`${text.work}: ${copy.playground.tools[tool].name}`}
        data-tool={tool}
        className="@container mt-5 overflow-hidden rounded-lg border border-(--tool-line) shadow-float md:mt-6"
      >
        <View
          state={state}
          act={act}
          stage={stage}
          goal={null}
          guided={hinted}
          result={result === null ? null : right ? 'right' : 'wrong'}
        />
      </div>

      <div className="mt-3 flex min-h-11 items-center justify-center text-center">
        {right ? null : hinted ? (
          <p className="text-ui leading-snug text-pretty">
            <strong className="font-bold text-foreground">
              {text.hintLabel}:
            </strong>{' '}
            {challenge.hint}
          </p>
        ) : (
          <Button variant="ghost" onClick={() => setHinted(true)}>
            <Lightbulb aria-hidden className="size-4" />
            {text.hint}
          </Button>
        )}
      </div>
    </Screen>
  );
}
