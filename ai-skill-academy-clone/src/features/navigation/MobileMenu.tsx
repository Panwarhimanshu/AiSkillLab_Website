import { Menu, X } from 'lucide-react';
import { copy } from '@/copy';
import { Link } from 'react-router';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogTrigger,
  SheetContent,
} from '@/components/ui/dialog';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { AvailableCourses, UpcomingCourses } from './CourseLists';
import { resourceLinks } from './links';
import type { Menus } from './use-menus';
import { Wordmark } from './Wordmark';

const rowClass =
  'centre-text text-title flex min-h-14 w-full items-center text-xl text-foreground';

export function MobileMenu({ menus }: { menus: Menus }) {
  const close = menus.closeForLink;
  const { openExpert } = useDialogs();

  return (
    <Dialog
      open={menus.open === 'mobile'}
      onOpenChange={(isOpen) => menus.setMenu('mobile', isOpen)}
    >
      <DialogTrigger asChild>
        <Button
          data-menu-trigger
          variant="ghost"
          size="icon"
          aria-label={copy.nav.openMenu}
        >
          <Menu aria-hidden className="size-[1.375rem]" />
        </Button>
      </DialogTrigger>
      <SheetContent onCloseAutoFocus={menus.onCloseAutoFocus}>
        <DialogTitle className="sr-only">{copy.nav.menu}</DialogTitle>
        {/* Matches the bar underneath, so the close button lands on the menu button. */}
        <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between bg-background pt-3 pr-[1.4375rem] pb-2 pl-9 md:pt-5 md:pr-[1.6875rem] md:pl-[2.6875rem]">
          <Wordmark onClick={close} />
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label={copy.nav.closeMenu}>
              <X aria-hidden className="size-[1.375rem]" />
            </Button>
          </DialogClose>
        </div>

        <div className="flex grow flex-col px-9 pb-6 md:px-[2.6875rem]">
          <Accordion
            type="single"
            collapsible
            value={menus.mobileSection}
            onValueChange={menus.setMobileSection}
            className="divide-y divide-border"
          >
            <AccordionItem value="courses">
              <AccordionTrigger className={rowClass}>
                {copy.nav.courses}
              </AccordionTrigger>
              <AccordionContent>
                <h3 className="pt-1 text-sm text-muted-foreground">
                  {copy.courses.available}
                </h3>
                <AvailableCourses
                  className="-mx-3.5 mt-1 sm:grid-cols-2"
                  onNavigate={close}
                />
                <Button asChild variant="outline" className="mt-2">
                  <Link to="/courses" onClick={close}>
                    {copy.courses.exploreAll}
                  </Link>
                </Button>
                <h3 className="text-title mt-8 text-lg text-foreground">
                  {copy.courses.upcoming}
                </h3>
                <UpcomingCourses className="mt-3 pb-6" onNavigate={close} />
              </AccordionContent>
            </AccordionItem>
            <MobileLink to="/practice" onClick={close}>
              {copy.nav.practice}
            </MobileLink>
            <MobileLink to="/leaderboard" onClick={close}>
              {copy.nav.leaderboard}
            </MobileLink>
            <AccordionItem value="resources">
              <AccordionTrigger className={rowClass}>
                {copy.nav.resources}
              </AccordionTrigger>
              <AccordionContent>
                <ul className="pb-3">
                  {resourceLinks.map(({ to, label }) => (
                    <li key={to}>
                      <Link
                        to={to}
                        onClick={close}
                        className="centre-text flex min-h-11 items-center font-normal text-foreground"
                      >
                        {copy.nav[label]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
            <MobileLink to="/about" onClick={close}>
              {copy.nav.about}
            </MobileLink>
          </Accordion>

          <div className="mt-auto flex flex-col gap-3 pt-8">
            <div className="flex flex-wrap items-center justify-between gap-x-8 text-foreground sm:justify-start">
              <button
                type="button"
                onClick={() => {
                  close();
                  openExpert();
                }}
                className="centre-text flex min-h-11 items-center font-normal"
              >
                {copy.nav.expert}
              </button>
              <Link
                to="/login"
                onClick={close}
                className="centre-text flex min-h-11 items-center font-normal"
              >
                {copy.nav.login}
              </Link>
            </div>
            <Button asChild size="lg" className="sm:self-start">
              <Link to="/onboarding" onClick={close}>
                {copy.nav.getStarted}
              </Link>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Dialog>
  );
}

function MobileLink({
  to,
  onClick,
  children,
}: {
  to: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <div>
      <Link to={to} onClick={onClick} className={rowClass}>
        {children}
      </Link>
    </div>
  );
}
