import { ArrowLeft, X } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import { MEASURED } from './session';

const text = copy.onboarding;

/** Two steps: choosing a tool, and finishing its activity. */
export function OnboardingProgress({ value }: { value: number }) {
  return (
    <div
      role="progressbar"
      aria-label={text.progress}
      aria-valuemin={0}
      aria-valuemax={MEASURED}
      aria-valuenow={value}
      aria-valuetext={`${value} ${text.of} ${MEASURED}`}
      className="mx-auto h-3.5 max-w-88 flex-1 overflow-hidden rounded-full bg-border"
    >
      <div
        style={{ transform: `translateX(${(value / MEASURED) * 100 - 100}%)` }}
        className="ob-progress size-full rounded-full bg-success"
      />
    </div>
  );
}

export function OnboardingLayout({
  progress,
  onBack,
  onExit,
  exitButton,
  children,
}: {
  progress: number;
  onBack: () => void;
  onExit: () => void;
  exitButton: Ref<HTMLButtonElement>;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-[66rem] items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 md:py-5">
          <Button
            variant="ghost"
            size="icon"
            aria-label={text.back}
            onClick={onBack}
          >
            <ArrowLeft aria-hidden className="size-6" />
          </Button>
          <OnboardingProgress value={progress} />
          <Button
            variant="ghost"
            size="icon"
            ref={exitButton}
            aria-label={text.exit}
            onClick={onExit}
          >
            <X aria-hidden className="size-6" />
          </Button>
        </div>
      </header>
      <main className="flex flex-1 flex-col overflow-x-clip">{children}</main>
    </div>
  );
}
