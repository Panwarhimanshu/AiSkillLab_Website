import type { ReactNode } from 'react';

/** One moment in a demonstration, in milliseconds from its start. */
export type Step<Action> = {
  at: number;
  /** Glides the simulated cursor to the control with this data-demo name. */
  moveTo?: string;
  /** Presses that control. */
  press?: string;
  /** Changes the demonstration exactly as a visitor's own action would. */
  run?: Action;
};

/**
 * One tool. The demonstration and the visitor drive the same reducer and the
 * same view, but the controller keeps their states apart.
 */
export type Activity<State, Action> = {
  initial: State;
  reduce: (state: State, action: Action) => State;
  /** True once the visitor has done the whole task. */
  isComplete: (state: State) => boolean;
  /** What to do next. */
  instruction: (state: State) => string;
  script: readonly Step<Action>[];
  /** Length of the demonstration, including time to read the result. */
  duration: number;
  View: (props: { state: State; act: (action: Action) => void }) => ReactNode;
};

/** Lets activities with different states share one list. */
export type AnyActivity = Activity<unknown, unknown>;

export const defineActivity = <State, Action>(
  activity: Activity<State, Action>,
) => activity as unknown as AnyActivity;

const GLIDE_MS = 850;

/** The cursor travels to a control, then presses it at the given time. */
export const click = <Action>(
  at: number,
  target: string,
  run?: Action,
): Step<Action>[] => [
  { at: at - GLIDE_MS, moveTo: target },
  { at, press: target, ...(run === undefined ? {} : { run }) },
];
