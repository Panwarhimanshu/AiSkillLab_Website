import { copy } from '@/copy';
import { Link, NavLink } from 'react-router';
import { Button } from '@/components/ui/button';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { useScrolled } from '@/lib/use-scrolled';
import { CoursesMenu } from './CoursesMenu';
import { MobileMenu } from './MobileMenu';
import { ResourcesMenu } from './ResourcesMenu';
import type { Menus } from './use-menus';
import { Wordmark } from './Wordmark';

const linkClass =
  'centre-text flex h-11 items-center rounded-full px-3 transition-colors duration-(--duration-press) hover:text-primary aria-[current=page]:text-primary';

export function SiteHeader({ menus }: { menus: Menus }) {
  const { openExpert } = useDialogs();
  const scrolled = useScrolled();

  return (
    <header className="sticky top-3 z-40 px-4 md:top-5">
      <nav
        aria-label={copy.nav.label}
        data-glass={scrolled || undefined}
        className="glass-bar group mx-auto flex h-[3.75rem] max-w-page items-center justify-between rounded-full border pr-1.5 pl-5 text-ui font-normal whitespace-nowrap text-foreground md:h-16 md:pr-2.5 md:pl-[1.625rem]"
      >
        <Wordmark />

        <div className="hidden items-center nav:flex">
          <CoursesMenu menus={menus} />
          <NavLink to="/practice" className={linkClass}>
            {copy.nav.practice}
          </NavLink>
          <NavLink to="/leaderboard" className={linkClass}>
            {copy.nav.leaderboard}
          </NavLink>
          <ResourcesMenu menus={menus} />
          <NavLink to="/about" className={linkClass}>
            {copy.nav.about}
          </NavLink>
        </div>

        <div className="flex items-center gap-0.5">
          <div className="hidden items-center nav:flex">
            <button type="button" onClick={openExpert} className={linkClass}>
              {copy.nav.expert}
            </button>
            <NavLink to="/login" className={`${linkClass} mr-2`}>
              {copy.nav.login}
            </NavLink>
          </div>
          <Button asChild className="hidden px-4 xs:inline-flex md:px-5">
            <Link to="/onboarding">{copy.nav.getStarted}</Link>
          </Button>
          <div className="nav:hidden">
            <MobileMenu menus={menus} />
          </div>
        </div>
      </nav>
    </header>
  );
}
