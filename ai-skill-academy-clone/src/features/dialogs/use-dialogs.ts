import { createContext, useContext } from 'react';
import type { CategoryId, CourseId } from '@/features/catalogue/courses';

export type Dialogs = {
  isOpen: boolean;
  openPreview: (id: CourseId) => void;
  openCategory: (id: CategoryId) => void;
  openExpert: () => void;
};

export const DialogsContext = createContext<Dialogs | null>(null);

export function useDialogs() {
  const dialogs = useContext(DialogsContext);
  if (!dialogs) throw new Error('useDialogs needs a DialogsProvider');
  return dialogs;
}
