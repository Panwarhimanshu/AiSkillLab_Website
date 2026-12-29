import { CourseGlyph } from '@/features/catalogue/CourseGlyph';
import type { CourseId } from '@/features/catalogue/courses';
import { hasToolIcon, ToolIcon } from '@/features/playground/ToolIcon';
import { cn } from '@/lib/utils';
import { brandsFor } from './brands';
import { BrandImage } from './BrandTile';
import { subjects } from './subjects';

/** Places on the 40 by 40 grid for one, two or four logos. */
const layouts: Record<number, { cx: number; cy: number; size: number }[]> = {
  1: [{ cx: 20, cy: 20, size: 38 }],
  2: [
    { cx: 12.5, cy: 12.5, size: 24 },
    { cx: 27.5, cy: 27.5, size: 24 },
  ],
  4: [
    { cx: 10.5, cy: 10.5, size: 18 },
    { cx: 29.5, cy: 10.5, size: 18 },
    { cx: 10.5, cy: 29.5, size: 18 },
    { cx: 29.5, cy: 29.5, size: 18 },
  ],
};

/** Small course icon for lists, menus and the tool selector. */
export function CourseIcon({
  id,
  className,
}: {
  id: CourseId;
  className?: string;
}) {
  const brands = brandsFor(id);
  const Subject = subjects[id];

  if (!brands && !Subject) {
    if (hasToolIcon(id)) return <ToolIcon id={id} className={className} />;
    return <CourseGlyph id={id} className={cn('text-primary', className)} />;
  }
  return (
    <svg
      aria-hidden
      viewBox={brands ? '0 0 40 40' : '40 30 325 325'}
      className={cn('overflow-visible', className)}
    >
      {brands
        ? brands.map((brand, index) => {
            const { cx, cy, size } = layouts[brands.length]![index]!;
            return (
              <BrandImage
                key={brand.product}
                brand={brand}
                cx={cx}
                cy={cy}
                size={size * brand.scale}
              />
            );
          })
        : Subject && <Subject />}
    </svg>
  );
}
