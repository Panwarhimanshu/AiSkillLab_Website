import { ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { copy } from '@/copy';
import { categories } from '@/features/catalogue/courses';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { REDUCED_MOTION, useMediaQuery } from '@/lib/use-media-query';

const text = copy.footer;
const linkClass =
  'centre-text inline-flex min-h-11 items-center text-left text-navy-soft transition-colors duration-(--duration-press) hover:text-white md:min-h-9';

const to = (path: string, label: string) => (
  <Link to={path} className={linkClass}>
    {label}
  </Link>
);

export function SiteFooter() {
  const { openExpert } = useDialogs();
  const wide = useMediaQuery('(min-width: 48rem)');
  const reduced = useMediaQuery(REDUCED_MOTION);

  const groups: readonly { title: string; links: readonly ReactNode[] }[] = [
    {
      title: text.courses,
      links: categories.map(({ id, name }) =>
        to(`/courses?category=${id}`, name),
      ),
    },
    {
      title: text.learning,
      links: [
        to('/practice', copy.nav.practice),
        to('/leaderboard', copy.nav.leaderboard),
        to('/resources/templates', copy.nav.resources),
        to('/verify', text.verify),
      ],
    },
    {
      title: text.company,
      links: [
        to('/about', copy.nav.about),
        to('/contact', text.contact),
        <a href="https://kanan.co" className={linkClass}>
          Kanan.co
        </a>,
      ],
    },
    {
      title: text.support,
      links: [
        to('/#faq', text.faqs),
        <button type="button" onClick={openExpert} className={linkClass}>
          {copy.nav.expert}
        </button>,
        to('/refund-policy', text.refunds),
        to('/help', text.help),
      ],
    },
  ];

  const list = (links: readonly ReactNode[]) => (
    <ul>
      {links.map((link, index) => (
        <li key={index}>{link}</li>
      ))}
    </ul>
  );

  return (
    <footer className="overflow-hidden bg-navy text-navy-soft">
      <div className="mx-auto max-w-[80.5rem] px-5 pt-16 sm:px-6 lg:pt-20">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1.1fr_3fr]">
          <div>
            <p className="text-title text-2xl text-white">{copy.site.title}</p>
            <p className="text-sm">Powered by Kanan</p>
            <p className="mt-4 max-w-xs text-pretty">{text.text}</p>
          </div>

          {wide ? (
            <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-8">
              {groups.map(({ title, links }) => (
                <section key={title}>
                  <h2 className="mb-1.5 font-bold text-white">{title}</h2>
                  {list(links)}
                </section>
              ))}
            </div>
          ) : (
            <Accordion
              type="multiple"
              className="divide-y divide-navy-line border-y border-navy-line"
            >
              {groups.map(({ title, links }) => (
                <AccordionItem key={title} value={title}>
                  <AccordionTrigger
                    heading="h2"
                    className="min-h-14 font-bold text-white"
                  >
                    {title}
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pb-4">{list(links)}</div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-7 border-navy-line text-ui md:border-t md:pt-5">
          {to('/privacy', text.privacy)}
          {to('/terms', text.terms)}
          <button
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
            }
            className={`${linkClass} ml-auto gap-2 text-white`}
          >
            {text.top}
            <ArrowUp aria-hidden className="size-4" />
          </button>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-navy-soft">
          {text.trademarks}
        </p>
      </div>
      <svg
        aria-hidden
        viewBox="0 0 1000 86"
        className="mt-8 block w-full fill-[#152749] font-heading"
      >
        <text
          x="8"
          y="92"
          textLength="984"
          lengthAdjust="spacingAndGlyphs"
          fontSize="205"
          fontWeight="700"
        >
          AI SKILL ACADEMY
        </text>
      </svg>
    </footer>
  );
}
