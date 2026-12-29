import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { PencilUnderline } from '@/components/art/moments';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';

export function HeroCopy() {
  return (
    <div className="enter-copy">
      <h1 data-scene="headline" className="text-display text-foreground">
        {/* Three short lines on phones, two everywhere else. */}
        <span className="block sm:inline">{copy.hero.line1} </span>
        <span className="block sm:inline">{copy.hero.line2} </span>
        <br className="max-sm:hidden" />
        <span className="relative inline-block">
          {copy.hero.line3}
          <PencilUnderline />
        </span>
      </h1>
      <div data-scene="support">
        <p className="mt-8 text-xl leading-tight font-normal text-balance text-body-strong lg:mt-10 lg:text-lead lg:leading-tight">
          {copy.hero.support}
        </p>
        <div className="mx-auto mt-6 flex max-w-88 flex-col justify-center gap-4 sm:max-w-none sm:flex-row lg:mt-7">
          <Button asChild size="cta">
            <Link to="/onboarding">
              {copy.hero.start}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline" size="cta">
            <Link to="/#courses">{copy.hero.explore}</Link>
          </Button>
        </div>
        <p className="mt-4 text-ui text-muted-foreground">
          {copy.hero.reassurance}
        </p>
      </div>
    </div>
  );
}
