import { useState, type ReactNode } from 'react';
import { CourseTiles } from '@/components/art/moments';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import {
  categories,
  courses,
  coursesIn,
  launchCourses,
  type CategoryId,
  type Course,
  type CourseId,
} from '@/features/catalogue/courses';
import {
  bundleState,
  previewPrice,
  priceLabel,
} from '@/features/catalogue/offers';

const text = copy.pricing;
const price = priceLabel(previewPrice);
const ready: ReadonlySet<CourseId> = new Set(launchCourses.map(({ id }) => id));

function Option({
  title,
  description,
  picture,
  children,
}: {
  title: string;
  description: string;
  picture: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col py-10 first:pt-0 last:pb-0 lg:px-10 lg:py-0 lg:first:pl-0 lg:last:pr-0">
      <div className="flex items-end lg:h-44">{picture}</div>
      <h3 className="text-title mt-7 text-2xl text-foreground lg:text-3xl">
        {title}
      </h3>
      <p className="mt-2 text-pretty">{description}</p>
      {price && (
        <p className="mt-5 text-lg font-bold text-foreground">{price}</p>
      )}
      {children}
    </section>
  );
}

function BundleStatus({ included }: { included: readonly Course[] }) {
  const state = bundleState(included, previewPrice);
  if (state.sellable) return null;
  return (
    <p className="mt-3 text-ui">
      <span className="font-bold text-foreground">
        {state.ready} of {state.total} {text.ready}.
      </span>{' '}
      {text.waiting}
    </p>
  );
}

const showCourses = () =>
  document.getElementById('courses')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth',
  });

export function Pricing() {
  const [bundle, setBundle] = useState<CategoryId>('digital');
  const bundled = coursesIn(bundle);

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className="mx-auto max-w-[80.5rem] px-5 py-16 sm:px-6 lg:py-28"
    >
      <div className="max-w-2xl">
        <h2 id="pricing-title" className="text-section">
          {text.title}
        </h2>
        <p className="mt-4 text-lg text-pretty">{text.intro}</p>
      </div>

      <div className="mt-12 grid divide-y divide-border lg:mt-14 lg:grid-cols-[0.8fr_1fr_1.2fr] lg:divide-x lg:divide-y-0">
        <Option
          title={text.one.title}
          description={text.one.text}
          picture={
            <div className="w-24">
              <CourseTiles ids={['google-sheets']} ready={ready} columns={1} />
            </div>
          }
        >
          <Button className="mt-5 self-start" onClick={showCourses}>
            {text.one.action}
          </Button>
        </Option>

        <Option
          title={text.bundle.title}
          description={text.bundle.text}
          picture={
            <div className="w-56">
              <CourseTiles
                ids={bundled.map(({ id }) => id)}
                ready={ready}
                columns={3}
              />
            </div>
          }
        >
          <BundleStatus included={bundled} />
          <label className="mt-4 block">
            <span className="sr-only">{text.bundle.choose}</span>
            <select
              value={bundle}
              onChange={(event) => setBundle(event.target.value as CategoryId)}
              className="centre-text h-12 w-full rounded-lg border-[1.5px] border-input bg-white px-3 font-normal text-foreground"
            >
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <ul className="mt-3 text-ui">
            {bundled.map(({ id, name }) => (
              <li
                key={id}
                className="inline after:content-[',_'] last:after:content-['.']"
              >
                {name}
              </li>
            ))}
          </ul>
        </Option>

        <Option
          title={text.all.title}
          description={text.all.text}
          picture={
            <CourseTiles
              ids={courses.map(({ id }) => id)}
              ready={ready}
              columns={8}
            />
          }
        >
          <BundleStatus included={courses} />
        </Option>
      </div>
      <p className="mt-10 border-t border-border pt-6 text-ui">
        {text.certificate}
      </p>
    </section>
  );
}
