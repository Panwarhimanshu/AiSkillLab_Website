import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'pressable centre-text inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        outline:
          'border-[1.5px] border-input bg-background text-foreground hover:bg-secondary',
        ghost: 'text-foreground hover:bg-muted',
      },
      size: {
        md: 'h-11 px-5 text-ui',
        lg: 'h-[3.125rem] px-6 text-base lg:h-[3.375rem] lg:px-7 lg:text-base',
        icon: 'size-11',
        /** The main actions of a page. Not for menus, forms or toolbars. */
        cta: 'cta min-h-15 gap-2.5 px-5 text-base leading-tight whitespace-normal xs:px-7 xs:text-lg xs:leading-tight sm:min-w-60 lg:min-h-17 lg:px-9 lg:text-xl lg:leading-tight',
      },
    },
    compoundVariants: [
      { variant: 'primary', size: 'cta', className: 'cta-primary' },
      {
        variant: 'outline',
        size: 'cta',
        className: 'border-2 hover:border-foreground hover:bg-white',
      },
    ],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({
  asChild = false,
  className,
  variant,
  size,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : 'button';
  return (
    <Component
      {...(asChild ? {} : { type: 'button' as const })}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
