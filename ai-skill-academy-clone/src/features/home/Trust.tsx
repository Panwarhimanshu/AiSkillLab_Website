import { ReviewedWork } from '@/components/art/moments';
import { Scene } from '@/components/art/Scene';
import { copy } from '@/copy';

const { title, text, points, kanan, kananLink } = copy.trust;

/**
 * How work is checked. Trainer profiles, student projects and testimonials
 * belong here once real, approved ones exist.
 */
export function Trust() {
  return (
    <section aria-labelledby="trust-title" className="bg-ivory">
      <div className="mx-auto grid max-w-[80.5rem] gap-x-20 gap-y-12 px-5 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
        <div>
          <h2 id="trust-title" className="text-section">
            {title}
          </h2>
          <p className="mt-4 text-lg text-pretty">{text}</p>
          <dl className="mt-8 grid gap-6">
            {points.map((point) => (
              <div key={point.title}>
                <dt className="text-lg font-bold text-foreground">
                  {point.title}
                </dt>
                <dd className="mt-0.5 text-pretty">{point.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-9 border-t border-[#e6e0d0] pt-6 text-foreground">
            {kanan}{' '}
            <a
              href="https://kanan.co"
              className="centre-text inline-flex min-h-11 items-center font-bold text-primary underline-offset-4 hover:underline"
            >
              {kananLink}
            </a>
          </p>
        </div>
        <Scene className="mx-auto w-full max-w-[38rem]">
          <ReviewedWork />
        </Scene>
      </div>
    </section>
  );
}
