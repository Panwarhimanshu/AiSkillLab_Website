import { CampusLeft, CampusRight } from '@/components/art/moments';
import { HeroCopy } from './HeroCopy';
import { HeroToolComposition } from './HeroToolComposition';

export function Hero() {
  return (
    <div className="relative overflow-hidden">
      <CampusLeft className="absolute bottom-0 left-0 w-[max(17rem,25vw)] max-lg:hidden" />
      <CampusRight className="absolute right-0 bottom-0 w-[max(17rem,25vw)] max-lg:hidden" />
      <div
        data-scene="grid"
        className="relative mx-auto grid max-w-[80.5rem] items-center px-5 pt-8 pb-20 sm:px-6 md:pt-12 lg:min-h-[min(calc(100svh-7.5rem),50rem)] lg:pt-6 lg:pb-32"
      >
        <HeroToolComposition>
          <HeroCopy />
        </HeroToolComposition>
      </div>
      {/* Shade under the edge of the section that slides over the hero. */}
      <div
        aria-hidden
        data-scene="shade"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-foreground/5 to-transparent opacity-0"
      />
    </div>
  );
}
