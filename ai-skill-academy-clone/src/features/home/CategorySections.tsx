import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { CategoryArt } from '@/components/art/category-art';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import { categories, type Category } from '@/features/catalogue/courses';
import { useDialogs } from '@/features/dialogs/use-dialogs';
import { useInView } from '@/lib/use-in-view';
import { cn } from '@/lib/utils';

/** One message, one picture and one action for each category. */
export function CategorySections() {
  return (
    <div className="mx-auto max-w-[72.5rem] px-5 py-6 sm:px-6 lg:py-8">
      <h2 className="sr-only">{copy.categories.title}</h2>
      {categories.map((category, index) => (
        <CategorySection
          key={category.id}
          category={category}
          pictureFirst={index % 2 === 0}
        />
      ))}
    </div>
  );
}

function CategorySection({
  category,
  pictureFirst,
}: {
  category: Category;
  pictureFirst: boolean;
}) {
  const { openCategory } = useDialogs();
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root);
  const onScreen = useInView(root, { live: true });
  const { id, name, headline, pitch, action } = category;

  return (
    <section
      ref={root}
      aria-labelledby={`category-${id}`}
      data-live={seen || undefined}
      data-away={!onScreen || undefined}
      className="category grid items-center gap-x-16 gap-y-5 py-10 max-md:text-center md:grid-cols-2 md:py-14 lg:gap-x-20 lg:py-18"
    >
      <div
        className={cn(
          'cat-enter mx-auto w-full max-w-[15rem] xs:max-w-[18.5rem] sm:max-w-[22rem] md:max-w-[31rem]',
          !pictureFirst && 'md:order-2',
        )}
      >
        <CategoryArt category={id} />
      </div>

      <div>
        <p
          id={`category-${id}`}
          className="cat-enter text-lg leading-tight font-bold text-muted-foreground"
        >
          {name}
        </p>
        <h3 className="cat-enter text-section mt-3">
          {headline[0]} <br />
          {headline[1]}
        </h3>
        <p className="cat-enter mx-auto mt-4 max-w-[31rem] text-xl leading-snug font-normal text-pretty text-body-strong md:mx-0 md:mt-5 lg:text-lead lg:leading-snug">
          {pitch}
        </p>
        <div className="cat-enter mt-6">
          <Button
            size="cta"
            aria-haspopup="dialog"
            className="max-md:w-full max-md:max-w-88 md:max-lg:px-5 md:max-lg:text-base lg:px-8"
            onClick={() => openCategory(id)}
          >
            {action}
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </div>
    </section>
  );
}
