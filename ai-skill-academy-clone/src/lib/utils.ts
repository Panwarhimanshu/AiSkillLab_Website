import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Our type roles set a font, not a size or colour, so they must not be merged
// away by text-lg or text-foreground.
const twMerge = extendTailwindMerge<'type-role'>({
  extend: {
    theme: { text: ['2xs', 'ui', 'code', 'lead'] },
    classGroups: { 'type-role': [{ text: ['display', 'title', 'section'] }] },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
