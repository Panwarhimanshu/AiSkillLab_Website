import { copy } from '@/copy';
import { Hero } from '@/features/hero/Hero';
import { CategorySections } from '@/features/home/CategorySections';
import { Faq } from '@/features/home/Faq';
import { FeaturedCourses } from '@/features/home/FeaturedCourses';
import { FinalInvitation } from '@/features/home/FinalInvitation';
import { Journey } from '@/features/home/Journey';
import { Pricing } from '@/features/home/Pricing';
import { HeroTransition } from '@/features/home/transition/HeroTransition';
import { Trust } from '@/features/home/Trust';

export function HomePage() {
  return (
    <>
      <title>{copy.site.title}</title>
      <HeroTransition>
        <Hero />
        <FeaturedCourses />
      </HeroTransition>
      <CategorySections />
      <Journey />
      <Pricing />
      <Trust />
      <Faq />
      <FinalInvitation />
    </>
  );
}
