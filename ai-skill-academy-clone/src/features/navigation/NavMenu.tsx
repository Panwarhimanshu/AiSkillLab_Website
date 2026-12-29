import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { Menus } from './use-menus';

type NavMenuProps = {
  menus: Menus;
  name: 'courses' | 'resources';
  label: string;
  alignOffset: number;
  className: string;
  children: ReactNode;
};

/** A navigation item that opens a panel by click, Enter or Space. */
export function NavMenu({
  menus,
  name,
  label,
  alignOffset,
  className,
  children,
}: NavMenuProps) {
  return (
    <Popover
      open={menus.open === name}
      onOpenChange={(isOpen) => menus.setMenu(name, isOpen)}
    >
      <PopoverTrigger
        data-menu-trigger
        className="centre-text group flex h-11 items-center gap-1 rounded-full px-3 transition-colors duration-(--duration-press) hover:text-primary data-[state=open]:text-primary"
      >
        {label}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform duration-(--duration-menu) ease-out group-data-[state=open]:rotate-180 motion-reduce:transition-none"
        />
      </PopoverTrigger>
      <PopoverContent
        aria-label={label}
        alignOffset={alignOffset}
        onCloseAutoFocus={menus.onCloseAutoFocus}
        className={className}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
