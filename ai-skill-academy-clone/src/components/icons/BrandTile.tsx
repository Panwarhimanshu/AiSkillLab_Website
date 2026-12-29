import { Ground, Solid } from '@/components/art/materials';
import { brandUrl, type Brand } from './brands';

/** Centre and half the width of the face, in the usual 400 by 400 box. */
const CX = 193;
const CY = 184;
const R = 132;

/** A rounded square whose sides curve all the way, like an app icon. */
function squircle(cx: number, cy: number, r: number) {
  const a = r * 0.988;
  const [left, right, top, bottom] = [cx - r, cx + r, cy - r, cy + r];
  return [
    `M${cx} ${top}`,
    `C${cx + a} ${top} ${right} ${cy - a} ${right} ${cy}`,
    `C${right} ${cy + a} ${cx + a} ${bottom} ${cx} ${bottom}`,
    `C${cx - a} ${bottom} ${left} ${cy + a} ${left} ${cy}`,
    `C${left} ${cy - a} ${cx - a} ${top} ${cx} ${top}Z`,
  ].join('');
}

const disc = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}a${r} ${r} 0 1 1 0 ${r * 2}a${r} ${r} 0 1 1 0 ${-r * 2}Z`;

const shapes = {
  mark: { face: squircle(CX, CY, R), bevel: squircle(CX, CY, R - 3.5) },
  'app-icon': { face: squircle(CX, CY, R), bevel: squircle(CX, CY, R - 2) },
  disc: { face: disc(CX, CY, R), bevel: disc(CX, CY, R - 2) },
};

/** The official file, centred. Never recoloured, cropped or redrawn. */
export function BrandImage({
  brand: { file, tileFile, ratio = 1 },
  cx,
  cy,
  size,
  large = false,
}: {
  brand: Brand;
  cx: number;
  cy: number;
  size: number;
  large?: boolean;
}) {
  return (
    <image
      href={brandUrl((large && tileFile) || file)}
      x={cx - size / 2}
      y={cy - size / 2}
      width={size * ratio}
      height={size}
    />
  );
}

/** One logo on a raised, softly lit surface. */
export function BrandTile({
  brand,
  grounded = true,
}: {
  brand: Brand;
  grounded?: boolean;
}) {
  const { face, bevel } = shapes[brand.face];
  const covered = brand.face !== 'mark';

  return (
    <g>
      {grounded && (
        <g className="tile-ground">
          <Ground cx={CX + 14} cy={346} rx={150} ry={20} />
          <Ground cx={CX + 12} cy={340} rx={96} ry={10} />
        </g>
      )}
      <g className="tile-body">
        <Solid path={face} m={brand.surface} d={22} />
        {!covered && (
          <>
            <path d={face} fill="url(#art-shade)" />
            <path d={face} fill="url(#art-sheen)" className="tile-sheen" />
            <path d={face} fill="url(#art-glint)" className="tile-glint" />
          </>
        )}
        <BrandImage
          brand={brand}
          cx={CX}
          cy={CY}
          size={covered ? R * 2 : R * 1.36 * brand.scale}
          large
        />
        <path
          d={bevel}
          fill="none"
          stroke="url(#art-rim)"
          strokeWidth={covered ? 4 : 5}
        />
      </g>
    </g>
  );
}
