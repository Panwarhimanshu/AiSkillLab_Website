import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;

/** Full-screen sheet, used for the mobile menu. */
export function SheetContent({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Content
        aria-describedby={undefined}
        className={cn(
          'sheet-panel fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-background outline-none',
          className,
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

/** Centred dialog. On phones it is a sheet rising from the bottom edge. */
export function ModalContent({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="modal-overlay fixed inset-0 z-50 grid items-end overflow-hidden bg-[#0c1a36]/45 sm:place-items-center sm:p-6">
        <DialogPrimitive.Content
          className={cn(
            'modal-panel relative max-h-[94svh] w-full overflow-y-auto overscroll-contain rounded-t-xl bg-background outline-none sm:max-h-[calc(100svh-3rem)] sm:rounded-xl',
            className,
          )}
          {...props}
        >
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  );
}
