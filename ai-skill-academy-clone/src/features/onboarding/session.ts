import { useEffect, useReducer } from 'react';
import { toolIds, type ToolId } from '@/features/playground/tools';

// Not asked during onboarding. Lessons can still adapt to these answers.
export const levels = ['new', 'basics', 'regular'] as const;
export type Level = (typeof levels)[number];

export const goals = [
  'productivity',
  'studies',
  'job',
  'business',
  'creative',
  'explore',
] as const;
export type Goal = (typeof goals)[number];

/** Choosing a tool, and finishing its activity. */
export const MEASURED = 2;

/**
 * A guest's practice, kept in this browser tab only. It never grants access,
 * points, progress or a certificate.
 */
export type Session = {
  /** Work in each tool, so changing tools loses nothing. */
  work: Partial<Record<ToolId, unknown>>;
  /** Tools whose activity was completed correctly. Skipping adds nothing. */
  finished: readonly ToolId[];
};

export type SessionEvent =
  | { type: 'work'; tool: ToolId; change: (work: unknown) => unknown }
  | { type: 'solve'; tool: ToolId }
  /** A finished activity starts fresh when it is chosen again. */
  | { type: 'choose'; tool: ToolId };

export const emptySession: Session = { work: {}, finished: [] };

export function sessionReducer(state: Session, event: SessionEvent): Session {
  const { tool } = event;
  const finished = state.finished.includes(tool);
  switch (event.type) {
    case 'work':
      return {
        ...state,
        work: { ...state.work, [tool]: event.change(state.work[tool]) },
      };
    case 'solve':
      return finished
        ? state
        : { ...state, finished: [...state.finished, tool] };
    case 'choose':
      return finished
        ? { ...state, work: { ...state.work, [tool]: undefined } }
        : state;
  }
}

const KEY = 'academy.onboarding';
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Anything unexpected in storage is dropped rather than trusted. */
export function readSession(stored: string | null): Session {
  try {
    const value: unknown = JSON.parse(stored ?? 'null');
    if (!isRecord(value)) return emptySession;
    const { work, finished } = value;
    return {
      work: Object.fromEntries(
        toolIds
          .filter((id) => isRecord(work) && isRecord(work[id]))
          .map((id) => [id, (work as Record<string, unknown>)[id]]),
      ),
      finished: Array.isArray(finished)
        ? toolIds.filter((id) => finished.includes(id))
        : [],
    };
  } catch {
    return emptySession;
  }
}

export function useSession() {
  const [session, send] = useReducer(sessionReducer, null, () => {
    try {
      return readSession(sessionStorage.getItem(KEY));
    } catch {
      return emptySession;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(session));
    } catch {
      // Storage can be switched off. Everything works until a refresh.
    }
  }, [session]);
  return [session, send] as const;
}
