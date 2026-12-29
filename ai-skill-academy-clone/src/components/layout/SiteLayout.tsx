import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { ArtDefs } from '@/components/art/materials';
import { copy } from '@/copy';
import { DialogsProvider } from '@/features/dialogs/DialogsProvider';
import { SiteHeader } from '@/features/navigation/SiteHeader';
import { useMenus } from '@/features/navigation/use-menus';
import { SiteFooter } from './SiteFooter';

export function SiteLayout() {
  const { pathname, hash, key } = useLocation();
  const menus = useMenus();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  // After a page change, start at the top and move focus to the new content.
  // A link such as /#faq scrolls to that section and focuses it instead.
  useEffect(() => {
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    const section = hash && document.getElementById(hash.slice(1));
    if (section) {
      section.scrollIntoView();
      section.focus({ preventScroll: true });
    } else if (changed) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname, hash, key]);

  return (
    <DialogsProvider>
      <ArtDefs />
      <a
        href="#main"
        className="fixed top-3 left-4 z-50 -translate-y-20 rounded-full bg-foreground px-5 py-3 font-bold text-white focus:translate-y-0"
      >
        {copy.site.skip}
      </a>
      <SiteHeader menus={menus} />
      <main id="main" ref={main} tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <SiteFooter />
    </DialogsProvider>
  );
}
