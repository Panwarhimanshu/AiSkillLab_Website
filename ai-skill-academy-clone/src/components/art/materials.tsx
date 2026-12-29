import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * The illustration kit. Every object is a soft matte solid lit from the upper
 * left, so its thickness always shows on the right and bottom edges.
 */

/** light, base, deep: the front face. edge, core: the side, near and far. */
const materials = {
  blue: ['#7aa8ff', '#2f6bf0', '#1f53d6', '#1a47b8', '#122f7c'],
  sky: ['#f6faff', '#d9e7ff', '#bdd4fc', '#9dbcf0', '#7698d8'],
  green: ['#74dc9d', '#26ad5e', '#178a48', '#12793c', '#0a4f27'],
  mint: ['#f4fcf7', '#d3f1df', '#b3e3c6', '#8ccda6', '#68b086'],
  white: ['#ffffff', '#fcfbf8', '#ece8df', '#d6d0c3', '#b5ad9c'],
  ivory: ['#fffdf6', '#f4ecda', '#e4d8bf', '#cbbb9b', '#a89671'],
  navy: ['#4a659b', '#20365f', '#14264a', '#0f1c38', '#070e1f'],
  honey: ['#ffe19a', '#f8be4a', '#e39f25', '#bd7d14', '#87560a'],
  // Surfaces chosen to suit a product's logo.
  graphite: ['#4a5160', '#262b36', '#161a22', '#0f1218', '#05070a'],
  lilac: ['#fbfaff', '#e6e2ff', '#cfc8fb', '#aea5ea', '#8278c8'],
  violet: ['#a78bfa', '#7d2ae7', '#6420ff', '#5a1fc0', '#3a1187'],
} as const;

export type Material = keyof typeof materials;

const face = (material: Material) => `url(#art-${material}-face)`;
const side = (material: Material) => `url(#art-${material}-side)`;

/** Shared gradients. Rendered once, near the top of the page. */
export function ArtDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        {Object.entries(materials).map(
          ([name, [light, base, deep, edge, core]]) => (
            <g key={name}>
              <linearGradient
                id={`art-${name}-face`}
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0" stopColor={light} />
                <stop offset="0.42" stopColor={base} />
                <stop offset="1" stopColor={deep} />
              </linearGradient>
              <linearGradient
                id={`art-${name}-side`}
                x1="0"
                y1="0"
                x2="0.6"
                y2="1"
              >
                <stop offset="0" stopColor={edge} />
                <stop offset="1" stopColor={core} />
              </linearGradient>
              <radialGradient
                id={`art-${name}-ball`}
                cx="0.34"
                cy="0.28"
                r="0.8"
              >
                <stop offset="0" stopColor={light} />
                <stop offset="0.5" stopColor={base} />
                <stop offset="1" stopColor={edge} />
              </radialGradient>
            </g>
          ),
        )}
        {/* Light catching the top and left edges, fading round the corner. */}
        <linearGradient id="art-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="art-sheen" cx="0.2" cy="0.08" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        {/* Second highlight for a raised logo, lower than the first. */}
        <radialGradient id="art-glint" cx="0.62" cy="0.02" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="art-shade" x1="0.3" y1="0.3" x2="0.8" y2="1">
          <stop offset="0.4" stopColor="#14264a" stopOpacity="0" />
          <stop offset="1" stopColor="#14264a" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="art-ground">
          <stop offset="0" stopColor="#14264a" stopOpacity="0.34" />
          <stop offset="0.55" stopColor="#14264a" stopOpacity="0.13" />
          <stop offset="1" stopColor="#14264a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="art-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#e6f0ff" stopOpacity="0.82" />
          <stop offset="1" stopColor="#c3d9ff" stopOpacity="0.9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/*
 * A soft shadow built from faint stacked shapes. An SVG blur looks the same,
 * but its first use kept the graphics processor busy for 50 to 80ms while
 * scrolling. Avoid clipPath in artwork too: that stalled for over 100ms.
 */
const SHADOW_SPREADS = [10.7, 6.2, 3.4, 1.1, -1.1, -3.4, -6.2, -10.7];

/** Share for each layer, so that together they reach the given opacity. */
const layerOpacity = (total: number) =>
  1 - (1 - total) ** (1 / SHADOW_SPREADS.length);

function CastShadow({
  x,
  y,
  w,
  h,
  r,
}: Pick<SlabProps, 'x' | 'y' | 'w' | 'h' | 'r'>) {
  return SHADOW_SPREADS.map((spread) => (
    <rect
      key={spread}
      x={x - spread}
      y={y - spread}
      width={Math.max(w + spread * 2, 0)}
      height={Math.max(h + spread * 2, 0)}
      rx={Math.max(r + spread, 4)}
      fill="#14264a"
      opacity={layerOpacity(0.24)}
    />
  ));
}

/** The same shadow for a line, such as a pencil. */
export function LineShadow({ d, width }: { d: string; width: number }) {
  return SHADOW_SPREADS.map((spread) => (
    <path
      key={spread}
      d={d}
      fill="none"
      stroke="#14264a"
      strokeWidth={Math.max(width + spread * 2, 1)}
      strokeLinecap="round"
      opacity={layerOpacity(0.16)}
    />
  ));
}

/** Direction of the visible thickness, per unit of depth. */
const DX = 0.55;

type SlabProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  m: Material;
  /** Thickness. */
  d?: number;
  /** Shadow on whatever lies behind. */
  cast?: number;
};

/** A rounded block. With r at half the size it becomes a disc or a capsule. */
export function Slab({ x, y, w, h, r, m, d = 10, cast = 0 }: SlabProps) {
  const dx = d * DX;
  const length = Math.hypot(dx, d) || 1;
  // Where the side leaves the face: the points facing across the depth.
  const nx = (r * d) / length;
  const ny = (r * dx) / length;
  const right = x + w;
  const bottom = y + h;
  const outline = [
    `M${right - r + nx} ${y + r - ny}`,
    `l${dx} ${d}`,
    `A${r} ${r} 0 0 1 ${right + dx} ${y + r + d}`,
    `V${bottom - r + d}`,
    `A${r} ${r} 0 0 1 ${right - r + dx} ${bottom + d}`,
    `H${x + r + dx}`,
    `A${r} ${r} 0 0 1 ${x + r - nx + dx} ${bottom - r + ny + d}`,
    `l${-dx} ${-d}Z`,
  ].join('');
  const box = { x, y, width: w, height: h, rx: r };

  return (
    <g>
      {cast > 0 && (
        <CastShadow
          x={x + dx + cast * 0.5}
          y={y + d + cast}
          w={w}
          h={h}
          r={r}
        />
      )}
      {d > 0 && <path d={outline} fill={side(m)} />}
      <rect {...box} fill={face(m)} />
      <rect {...box} fill="url(#art-sheen)" />
      {(m === 'white' || m === 'ivory') && d > 0 && (
        <rect {...box} fill="none" stroke="#8a7f68" strokeOpacity="0.22" />
      )}
      <rect
        x={x + 1}
        y={y + 1}
        width={w - 2}
        height={h - 2}
        rx={Math.max(r - 1, 0)}
        fill="none"
        stroke="url(#art-rim)"
        strokeWidth="2"
      />
    </g>
  );
}

export function Disc({
  cx,
  cy,
  r,
  ...rest
}: { cx: number; cy: number; r: number } & Pick<
  SlabProps,
  'm' | 'd' | 'cast'
>) {
  return <Slab x={cx - r} y={cy - r} w={r * 2} h={r * 2} r={r} {...rest} />;
}

export function Ball({
  cx,
  cy,
  r,
  m,
}: {
  cx: number;
  cy: number;
  r: number;
  m: Material;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#art-${m}-ball)`} />
      <ellipse
        cx={cx - r * 0.36}
        cy={cy - r * 0.44}
        rx={r * 0.26}
        ry={r * 0.16}
        fill="#fff"
        opacity="0.75"
        transform={`rotate(-34 ${cx - r * 0.36} ${cy - r * 0.44})`}
      />
    </g>
  );
}

/** A bent rod that follows any path. */
export function Tube({
  d,
  width,
  m,
  depth = width * 0.4,
  gloss = true,
}: {
  d: string;
  width: number;
  m: Material;
  depth?: number;
  gloss?: boolean;
}) {
  const [light, base, , edge, core] = materials[m];
  const steps = Math.max(2, Math.ceil(depth / 2));
  const stroke = {
    d,
    // Lets CSS draw the rod along its length.
    pathLength: 1,
    fill: 'none',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;

  return (
    <g>
      {Array.from({ length: steps }, (_, index) => {
        const offset = (depth * (steps - index)) / steps;
        return (
          <path
            key={index}
            {...stroke}
            stroke={index < steps / 2 ? core : edge}
            strokeWidth={width}
            transform={`translate(${offset * DX} ${offset})`}
          />
        );
      })}
      <path {...stroke} stroke={base} strokeWidth={width} />
      {gloss && (
        <path
          {...stroke}
          stroke={light}
          strokeWidth={width * 0.3}
          opacity="0.9"
          transform={`translate(${-width * 0.2} ${-width * 0.22})`}
        />
      )}
    </g>
  );
}

/** Any flat outline given thickness by stacking it along the depth. */
export function Solid({
  path,
  m,
  d = 12,
}: {
  path: string;
  m: Material;
  d?: number;
}) {
  const [, , , edge, core] = materials[m];
  return (
    <g>
      {Array.from({ length: Math.ceil(d / 1.5) }, (_, index) => {
        const offset = d - index * 1.5;
        return (
          <path
            key={index}
            d={path}
            fill={offset > d / 2 ? core : edge}
            transform={`translate(${offset * DX} ${offset})`}
          />
        );
      })}
      <path d={path} fill={face(m)} />
      <path d={path} fill="none" stroke="url(#art-rim)" strokeWidth="2" />
    </g>
  );
}

/** Printed line of text on a surface. */
export function Bar({
  x,
  y,
  w,
  h = 9,
  fill = '#c9d3e4',
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  fill?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />;
}

/** Soft shadow where an object meets the ground. */
export function Ground({
  cx,
  cy,
  rx,
  ry = rx * 0.16,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
}) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#art-ground)" />;
}

/** Label sizes are given for ordinary fonts. Dongle's letters are smaller. */
const DONGLE_SCALE = 1.6;

export function Label({
  x,
  y,
  size = 20,
  fill = '#14264a',
  children,
  anchor = 'start',
}: {
  x: number;
  y: number;
  size?: number;
  fill?: string;
  children: ReactNode;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontSize={size * DONGLE_SCALE}
      fontWeight="700"
      textAnchor={anchor}
      className="font-heading"
    >
      {children}
    </text>
  );
}

/**
 * Moves with the pointer inside a <Scene>. Larger depth reads as closer.
 * Position children with their own transform attribute.
 */
export function Layer({
  depth = 0,
  className,
  children,
}: {
  depth?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <g
      className={cn('art-layer', className)}
      style={{ '--depth': depth } as CSSProperties}
    >
      {children}
    </g>
  );
}
