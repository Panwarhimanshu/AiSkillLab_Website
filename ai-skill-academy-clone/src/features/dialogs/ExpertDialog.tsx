import { X } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogTitle,
  ModalContent,
} from '@/components/ui/dialog';
import { copy } from '@/copy';

const text = copy.expert;
const inputClass =
  'centre-text mt-1.5 h-12 w-full rounded-lg border-[1.5px] border-input bg-white px-3.5 text-base text-foreground';

function Field({
  label,
  className,
  ...props
}: ComponentProps<'input'> & { label: string }) {
  return (
    <label className={className}>
      <span className="font-normal text-foreground">{label}</span>
      <input required className={inputClass} {...props} />
    </label>
  );
}

/**
 * The callback form, for review only. It is not connected to anything, so
 * whatever is typed stays in the browser and disappears when the form closes.
 */
export function ExpertDialog({
  open,
  onClose,
  onCloseAutoFocus,
}: {
  open: boolean;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <ModalContent
        aria-describedby="expert-notice"
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-w-[40rem] p-6 sm:p-9"
      >
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={text.close}
            className="absolute top-3 right-3"
          >
            <X aria-hidden className="size-5" />
          </Button>
        </DialogClose>
        <DialogTitle className="text-title pr-10 text-3xl leading-tight text-foreground">
          {text.title}
        </DialogTitle>
        <p id="expert-notice" className="mt-3">
          {text.notice}
        </p>
        <ExpertForm />
      </ModalContent>
    </Dialog>
  );
}

function ExpertForm() {
  const [tried, setTried] = useState(false);

  return (
    <form
      className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
      }}
    >
      <Field label={text.name} name="name" autoComplete="name" />
      <Field label={text.mobile} name="mobile" type="tel" autoComplete="tel" />
      <Field
        label={text.email}
        name="email"
        type="email"
        autoComplete="email"
        spellCheck={false}
      />
      <Field label={text.city} name="city" autoComplete="address-level2" />
      <label className="sm:col-span-2">
        <span className="font-normal text-foreground">{text.service}</span>
        <select required name="service" defaultValue="" className={inputClass}>
          <option value="" disabled>
            {text.choose}
          </option>
          {text.services.map((service) => (
            <option key={service}>{service}</option>
          ))}
        </select>
      </label>
      <Field label={text.date} name="date" type="date" />
      <Field label={text.time} name="time" type="time" />
      <label className="flex gap-3 text-ui sm:col-span-2">
        <input
          required
          type="checkbox"
          name="consent"
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        {text.consent}
      </label>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg">
          {text.submit}
        </Button>
        <p role="status" className="mt-3 min-h-6 font-normal text-foreground">
          {tried && text.notSent}
        </p>
      </div>
    </form>
  );
}
