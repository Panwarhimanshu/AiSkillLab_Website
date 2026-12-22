import { create } from 'zustand';
import { courses } from './lib/courses';
import type { Workshop } from './types';

// Same localStorage keys and fallbacks as the prototype: demo state lives on this device only.
const storageKey = 'skill-lab-bookmarks-v1', progressKey = 'skill-lab-steps-v1';
const tierKey = 'skill-lab-demo-tier', advancedKey = 'skill-lab-advanced-v2';

export type Tier = 'guest' | 'free' | 'premium';
type Progress = Record<string, boolean[]>;
type Advanced = Record<string, { done?: boolean; notes?: string }>;

let saved = new Set<string>(), progress: Progress = {}, temporary = false;
try {
  const ids: string[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
  saved = new Set(ids.filter(id => courses.some(c => c.id === id)));
  progress = JSON.parse(localStorage.getItem(progressKey) || '{}') || {};
} catch { temporary = true; }
let tier: Tier = 'guest', advanced: Advanced = {};
try {
  const value = localStorage.getItem(tierKey);
  if (value === 'free' || value === 'premium') tier = value;
  advanced = JSON.parse(localStorage.getItem(advancedKey) || '{}');
} catch { /* keep defaults */ }

interface LabState {
  tier: Tier;
  saved: Set<string>;
  progress: Progress;
  advanced: Advanced;
  temporary: boolean;
  setTier: (tier: Tier) => void;
  toggleSaved: (id: string) => void;
  addSaved: (id: string) => void;
  setStep: (id: string, step: number, checked: boolean) => void;
  setAdvanced: (id: string, patch: { done?: boolean; notes?: string }) => void;
}

export const useLab = create<LabState>((set, get) => {
  const persist = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...get().saved]));
      localStorage.setItem(progressKey, JSON.stringify(get().progress));
    } catch { set({ temporary: true }); }
  };
  return {
    tier, saved, progress, advanced, temporary,
    setTier: value => { set({ tier: value }); try { localStorage.setItem(tierKey, value); } catch { /* ignore */ } },
    toggleSaved: id => {
      const next = new Set(get().saved);
      if (next.has(id)) next.delete(id); else next.add(id);
      set({ saved: next }); persist();
    },
    addSaved: id => { set({ saved: new Set(get().saved).add(id) }); persist(); },
    setStep: (id, step, checked) => {
      const list = Array.isArray(get().progress[id]) ? [...get().progress[id]] : [];
      list[step] = checked;
      set({ progress: { ...get().progress, [id]: list } }); persist();
    },
    setAdvanced: (id, patch) => {
      const next = { ...get().advanced, [id]: { ...get().advanced[id], ...patch } };
      set({ advanced: next });
      try { localStorage.setItem(advancedKey, JSON.stringify(next)); } catch { /* ignore */ }
    },
  };
});

export const doneCount = (c: Workshop, progress: Progress) => c.steps.filter((_, j) => progress[c.id]?.[j]).length;

// Session-only UI state that the prototype kept in module variables.
export interface CatalogState { q: string; page: number; filter: string; duration: string; sort: string }
export const catalogDefaults: CatalogState = { q: '', page: 0, filter: 'all', duration: 'all', sort: 'default' };

interface UiState {
  afterLogin: string;
  pendingSave: string | null;
  toast: string;
  catalog: CatalogState;
  category: 'current' | 'saved' | 'complete';
  demo: { index: number; choice: number | null; correct: number; finished: boolean };
  showToast: (text: string) => void;
}

let timeout: ReturnType<typeof setTimeout> | undefined;
export const useUi = create<UiState>(set => ({
  afterLogin: 'learning',
  pendingSave: null,
  toast: '',
  catalog: catalogDefaults,
  category: 'current',
  demo: { index: 0, choice: null, correct: 0, finished: false },
  showToast: text => {
    clearTimeout(timeout);
    set({ toast: text });
    timeout = setTimeout(() => set({ toast: '' }), 2600);
  },
}));
