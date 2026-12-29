import { objects } from '@/components/art/launch-objects';
import { Ground, Slab } from '@/components/art/materials';
import { CourseGlyphPaths } from '@/features/catalogue/CourseGlyph';
import type { CourseId } from '@/features/catalogue/courses';
import { brandsFor, type Brand } from './brands';
import { BrandTile } from './BrandTile';
import { subjects } from './subjects';

/** Where each logo goes when a course has more than one, back to front. */
const layouts: Record<number, { x: number; y: number; s: number }[]> = {
  2: [
    { x: 6, y: 4, s: 0.66 },
    { x: 136, y: 112, s: 0.66 },
  ],
  4: [
    { x: 10, y: 6, s: 0.5 },
    { x: 166, y: 6, s: 0.5 },
    { x: 10, y: 162, s: 0.5 },
    { x: 166, y: 162, s: 0.5 },
  ],
};

function BrandGroup({ brands }: { brands: readonly Brand[] }) {
  const layout = layouts[brands.length];
  if (!layout) return <BrandTile brand={brands[0]!} />;
  return (
    <>
      <g className="tile-ground">
        <Ground cx={206} cy={350} rx={158} ry={20} />
      </g>
      {brands.map((brand, index) => {
        const { x, y, s } = layout[index]!;
        return (
          <g key={brand.product} transform={`translate(${x} ${y}) scale(${s})`}>
            <BrandTile brand={brand} grounded={false} />
          </g>
        );
      })}
    </>
  );
}

/**
 * A course's dimensional artwork in a 400 by 400 box, for use inside an SVG:
 * its product's logo, or an original object for a general subject.
 */
export function CourseArt({ id }: { id: CourseId }) {
  const brands = brandsFor(id);
  if (brands) return <BrandGroup brands={brands} />;

  const Drawing = subjects[id] ?? objects[id];
  if (Drawing) return <Drawing />;

  return (
    <>
      <Ground cx={204} cy={336} rx={132} />
      <Slab x={88} y={74} w={216} h={216} r={58} m="blue" d={28} />
      <g transform="translate(132 118) scale(4)" color="#fff">
        <CourseGlyphPaths id={id} />
      </g>
    </>
  );
}
