import { QuestionObject } from '@/components/art/moments';
import { Scene } from '@/components/art/Scene';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import { useDialogs } from '@/features/dialogs/use-dialogs';

export function Faq() {
  const { openExpert } = useDialogs();

  return (
    <section
      id="faq"
      tabIndex={-1}
      aria-labelledby="faq-title"
      className="mx-auto grid outline-none max-w-[80.5rem] gap-x-20 gap-y-10 px-5 py-16 sm:px-6 lg:grid-cols-[0.8fr_1fr] lg:py-28"
    >
      <div className="self-start lg:sticky lg:top-32">
        <h2 id="faq-title" className="text-section">
          {copy.faq.title}
        </h2>
        <p className="mt-4 max-w-md text-lg text-pretty">{copy.faq.text}</p>
        <Button size="lg" className="mt-6" onClick={openExpert}>
          {copy.nav.expert}
        </Button>
        <Scene className="mt-8 w-[min(80%,24rem)] max-lg:hidden">
          <QuestionObject />
        </Scene>
      </div>

      <Accordion
        type="single"
        collapsible
        defaultValue="0"
        className="self-start divide-y divide-border border-y border-border"
      >
        {copy.faq.items.map(({ q, a }, index) => (
          <AccordionItem key={q} value={String(index)}>
            <AccordionTrigger className="min-h-16 gap-6 py-4 text-lg leading-snug font-bold text-foreground">
              {q}
            </AccordionTrigger>
            <AccordionContent>
              <p className="max-w-prose pr-10 pb-6 text-pretty">{a}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
