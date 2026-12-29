/** Poster sizes are percentages of its width. It is 100 wide and 125 tall. */
export const POSTER = { width: 100, height: 125 };
export const GRAPHIC = 46;
const EDGE = 4;

export const faces = [
  {
    id: 'brand',
    name: 'Rounded',
    family: 'var(--font-heading)',
    lineHeight: 0.66,
    /** Dongle is small for its size, so it is set larger. */
    scale: 1.7,
    width: 0.44,
  },
  {
    id: 'serif',
    name: 'Classic',
    family: "Georgia, 'Times New Roman', serif",
    lineHeight: 1.1,
    scale: 1,
    width: 0.84,
  },
  {
    id: 'mono',
    name: 'Typewriter',
    family: "Consolas, 'Courier New', monospace",
    lineHeight: 1.1,
    scale: 1.1,
    width: 0.56,
  },
] as const;
export type FaceId = (typeof faces)[number]['id'];

export const sizes = [
  { id: 'small', name: 'Small', size: 6 },
  { id: 'medium', name: 'Medium', size: 10 },
  { id: 'large', name: 'Large', size: 14 },
] as const;
export type SizeId = (typeof sizes)[number]['id'];

export const inks = [
  { name: 'White', fill: '#ffffff' },
  { name: 'Navy', fill: '#14213d' },
  { name: 'Lemon', fill: '#ffd34d' },
  { name: 'Violet', fill: '#5a3fe0' },
] as const;

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
/** The contrast ratio web accessibility guidelines use, from 1 to 21. */
export function contrast(one: string, two: string) {
  const [high, low] = [light(one), light(two)].sort((a, b) => b - a);
  return (high! + 0.05) / (low! + 0.05);
}

export type Place = { x: number; y: number };
export type Box = Place & { width: number; height: number };

/** The headline's type size and box. Long words shrink to fit the page. */
export function headlineBox(
  text: string,
  faceId: FaceId,
  sizeId: SizeId,
  place: Place,
): Box & { fontSize: number } {
  const face = faces.find(({ id }) => id === faceId)!;
  const lines = text.split('\n');
  const longest = Math.max(...lines.map((line) => line.length), 1);
  const wanted = sizes.find(({ id }) => id === sizeId)!.size * face.scale;
  const fontSize = Math.min(wanted, 88 / (longest * face.width));
  return {
    ...place,
    fontSize,
    width: longest * face.width * fontSize,
    height: lines.length * face.lineHeight * fontSize,
  };
}

/** Keeps something inside the page, and lets it settle on the centre lines. */
export function settle({ x, y, width, height }: Box, snap = 0): Place {
  const within = (value: number, size: number, page: number) => {
    const centred = (page - size) / 2;
    const free = Math.min(Math.max(value, 0), page - size);
    return Math.abs(free - centred) < snap ? centred : free;
  };
  return {
    x: within(x, width, POSTER.width),
    y: within(y, height, POSTER.height),
  };
}

export type Edge = 'left' | 'centre' | 'right' | 'top' | 'middle' | 'bottom';
/** Lines something up with an edge or the middle of the page. */
export function align(box: Box, edge: Edge): Place {
  const { x, y, width, height } = box;
  return {
    left: { x: 8, y },
    centre: { x: (POSTER.width - width) / 2, y },
    right: { x: POSTER.width - 8 - width, y },
    top: { x, y: 10 },
    middle: { x, y: (POSTER.height - height) / 2 },
    bottom: { x, y: POSTER.height - 10 - height },
  }[edge];
}

/** A touch of overlap is a design choice. Covering the words is not. */
export function overlaps(one: Box, two: Box) {
  const x =
    Math.min(one.x + one.width, two.x + two.width) - Math.max(one.x, two.x);
  const y =
    Math.min(one.y + one.height, two.y + two.height) - Math.max(one.y, two.y);
  return x > 2 && y > 2;
}
export const tooClose = ({ x, y, width, height }: Box) =>
  x < EDGE ||
  y < EDGE ||
  x + width > POSTER.width - EDGE ||
  y + height > POSTER.height - EDGE;
