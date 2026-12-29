import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { CourseObject } from '@/components/art/CourseObject';
import { Scene } from '@/components/art/Scene';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import type { FeaturedId } from '@/features/catalogue/courses';
import { useDialogs } from '@/features/dialogs/use-dialogs';

/** Course objects entering from both sides, clear of the words. */
const objects: readonly { id: FeaturedId; className: string }[] = [
  {
    id: 'google-sheets',
    className:
      'left-[4%] top-8 w-26 sm:w-36 lg:left-[5vw] lg:top-10 lg:w-[14.5vw] lg:max-w-[15rem]',
  },
  {
    id: 'gmail',
    className: 'max-lg:hidden left-[14vw] bottom-8 w-[9.5vw] max-w-[9.5rem]',
  },
  {
    id: 'canva',
    className:
      'right-[4%] top-8 w-26 sm:w-36 lg:right-[5vw] lg:top-8 lg:w-[14.5vw] lg:max-w-[15rem]',
  },
  {
    id: 'chatgpt-fundamentals',
    className: 'max-lg:hidden right-[14vw] bottom-8 w-[9.5vw] max-w-[9.5rem]',
  },
];

export function FinalInvitation() {
  const { openExpert } = useDialogs();

  return (
    <section aria-labelledby="invite-title" className="bg-field-sky">
      <Scene className="relative overflow-hidden">
        {objects.map(({ id, className }) => (
          <div key={id} aria-hidden className={`absolute ${className}`}>
            <CourseObject id={id} />
          </div>
        ))}
        <div className="relative mx-auto max-w-[46rem] px-5 pt-40 pb-16 text-center sm:pt-52 lg:py-28">
          <h2 id="invite-title" className="text-section lg:text-[6rem]">
            {copy.invite.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[34rem] text-xl leading-snug font-normal text-balance text-body-strong lg:text-lead lg:leading-snug">
            {copy.invite.text}
          </p>
          <div className="mx-auto mt-7 flex max-w-88 flex-col justify-center gap-4 sm:max-w-none sm:flex-row">
            <Button asChild size="cta">
              <Link to="/onboarding">
                {copy.invite.start}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button size="cta" variant="outline" onClick={openExpert}>
              {copy.invite.expert}
            </Button>
          </div>
          <p className="mt-5 text-ui text-body">{copy.invite.reassurance}</p>
        </div>
      </Scene>
    </section>
  );
}
