import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Menu = 'courses' | 'resources' | 'mobile';

/** Keep in step with --breakpoint-nav in tokens.css. */
const DESKTOP_NAV_QUERY = '(min-width: 75rem)';

/**
 * One menu is open at a time. On close, focus returns to the menu's trigger,
 * unless the visitor followed a link or opened a dialog from the menu.
 */
export function useMenus() {
  const [open, setOpen] = useState<Menu | null>(null);
  const [mobileSection, setMobileSection] = useState('');
  const focusAfterClose = useRef<'trigger' | 'none'>('trigger');

  // A menu for one layout must not stay open in the other.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_NAV_QUERY);
    const close = () => setOpen(null);
    query.addEventListener('change', close);
    return () => query.removeEventListener('change', close);
  }, []);

  const setMenu = useCallback((menu: Menu, isOpen: boolean) => {
    if (isOpen) {
      focusAfterClose.current = 'trigger';
      setMobileSection('');
    }
    setOpen((current) => (isOpen ? menu : current === menu ? null : current));
  }, []);

  const closeForLink = useCallback(() => {
    focusAfterClose.current = 'none';
    setOpen(null);
  }, []);

  const onCloseAutoFocus = useCallback((event: Event) => {
    if (focusAfterClose.current === 'none') event.preventDefault();
  }, []);

  return useMemo(
    () => ({
      open,
      mobileSection,
      setMobileSection,
      setMenu,
      closeForLink,
      onCloseAutoFocus,
    }),
    [open, mobileSection, setMenu, closeForLink, onCloseAutoFocus],
  );
}

export type Menus = ReturnType<typeof useMenus>;
