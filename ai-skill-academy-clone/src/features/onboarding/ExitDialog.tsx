import type { RefObject } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogTitle,
  ModalContent,
} from '@/components/ui/dialog';
import { copy } from '@/copy';

const text = copy.onboarding.leave;

export function ExitDialog({
  open,
  onOpenChange,
  returnTo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Takes the focus back when the guest stays. */
  returnTo: RefObject<HTMLElement | null>;
}) {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ModalContent
        aria-describedby="leave-text"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnTo.current?.focus();
        }}
        className="max-w-[27rem] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center sm:p-8"
      >
        <DialogTitle className="text-title text-2xl leading-tight text-foreground">
          {text.title}
        </DialogTitle>
        <p id="leave-text" className="mt-2 text-base leading-snug">
          {text.text}
        </p>
        <div className="mt-6 grid gap-2">
          <DialogClose asChild>
            <Button size="lg">{text.stay}</Button>
          </DialogClose>
          <Button variant="ghost" size="lg" onClick={() => void navigate('/')}>
            {text.exit}
          </Button>
        </div>
      </ModalContent>
    </Dialog>
  );
}
