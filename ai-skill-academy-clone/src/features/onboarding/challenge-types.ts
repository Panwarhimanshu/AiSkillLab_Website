import type { ReactNode } from 'react';
import type { Goal } from './session';

export type Stage = 0 | 1 | 2;

export type Challenge<State> = {
  title: string;
  /** What to do, step by step. */
  task: string;
  /** The same, shorter, for people who know the tool. */
  brief: string;
  hint: string;
  /** True when the task is done, or a friendly explanation of what is not. */
  check: (state: State, goal: Goal | null) => true | string;
  /** Shown when it is right, with the reason. */
  praise: string;
  lesson: string;
  /** For the summary: what the guest has just shown they can do. */
  skill: string;
};

export type ChallengeViewProps<State, Action> = {
  state: State;
  act: (action: Action) => void;
  stage: Stage;
  goal: Goal | null;
  /** Marks the controls to use. For complete beginners. */
  guided: boolean;
  /** Null until checked. */
  result: 'right' | 'wrong' | null;
};

/** One tool: a small working app, and three challenges that build on it. */
export type ToolLesson<State, Action> = {
  goals: readonly Goal[];
  initial: State;
  reduce: (state: State, action: Action) => State;
  challenges: readonly [Challenge<State>, Challenge<State>, Challenge<State>];
  View: (props: ChallengeViewProps<State, Action>) => ReactNode;
};

/** Lets tools with different states share one list. */
export type AnyLesson = ToolLesson<unknown, unknown>;
export const defineLesson = <State, Action>(
  lesson: ToolLesson<State, Action>,
) => lesson as unknown as AnyLesson;
