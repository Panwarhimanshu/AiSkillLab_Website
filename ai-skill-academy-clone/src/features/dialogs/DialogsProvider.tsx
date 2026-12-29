import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { CategoryId, CourseId } from '@/features/catalogue/courses';
import { CategoryDialog } from './CategoryDialog';
import { CoursePreview } from './CoursePreview';
import { ExpertDialog } from './ExpertDialog';
import { DialogsContext } from './use-dialogs';

type Current =
  | { type: 'preview'; id: CourseId }
  | { type: 'category'; id: CategoryId }
  | { type: 'expert' };

const canTakeFocus = (element: Element | null): element is HTMLElement =>
  element instanceof HTMLElement &&
  element !== document.body &&
  element.isConnected &&
  element.getClientRects().length > 0;

/**
 * One course preview, category list and callback form, opened from anywhere on the site.
 * Focus returns to the control that opened them, or to the header menu button
 * when that control sat inside a menu that has since closed.
 */
export function DialogsProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Current | null>(null);
  const opener = useRef<Element | null>(null);

  const dialogs = useMemo(() => {
    const open = (next: Current) => {
      opener.current = document.activeElement;
      setCurrent(next);
    };
    return {
      isOpen: current !== null,
      openPreview: (id: CourseId) => open({ type: 'preview', id }),
      openCategory: (id: CategoryId) => open({ type: 'category', id }),
      openExpert: () => open({ type: 'expert' }),
    };
  }, [current]);

  const close = () => setCurrent(null);
  const returnFocus = (event: Event) => {
    event.preventDefault();
    const fallback = [...document.querySelectorAll('[data-menu-trigger]')].find(
      canTakeFocus,
    );
    const target = canTakeFocus(opener.current) ? opener.current : fallback;
    target?.focus({ preventScroll: true });
  };

  return (
    <DialogsContext value={dialogs}>
      {children}
      <CoursePreview
        id={current?.type === 'preview' ? current.id : null}
        onClose={close}
        onCloseAutoFocus={returnFocus}
      />
      <CategoryDialog
        id={current?.type === 'category' ? current.id : null}
        onClose={close}
        onCloseAutoFocus={returnFocus}
      />
      <ExpertDialog
        open={current?.type === 'expert'}
        onClose={close}
        onCloseAutoFocus={returnFocus}
      />
    </DialogsContext>
  );
}
