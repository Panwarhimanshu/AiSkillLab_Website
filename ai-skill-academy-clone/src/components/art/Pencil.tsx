import { Slab } from './materials';

/** Points left, with the tip at 0,0. About 200 units long. */
export function Pencil() {
  return (
    <g>
      <path d="M0 0 L46 -17 L46 17 Z" fill="url(#art-ivory-face)" />
      <path d="M0 0 L46 6 L46 17 Z" fill="#c9b48a" opacity="0.7" />
      <path d="M0 0 L16 -6 L16 6 Z" fill="#14264a" />
      <path d="M46 -17 H160 V-6 H46 Q41 -11 46 -17Z" fill="#8bb2ff" />
      <path d="M46 -6 H160 V7 H46 Q41 0 46 -6Z" fill="#2f6bf0" />
      <path d="M46 7 H160 V17 H46 Q41 12 46 7Z" fill="#1a47b8" />
      <rect
        x="50"
        y="-14"
        width="104"
        height="3"
        rx="1.5"
        fill="#fff"
        opacity="0.6"
      />
      <Slab x={158} y={-18} w={18} h={36} r={4} m="white" d={0} />
      <path d="M164 -18V18M170 -18V18" stroke="#b5ad9c" strokeWidth="1.5" />
      <path
        d="M176 -17 H190 Q202 -17 202 0 Q202 17 190 17 H176Z"
        fill="url(#art-honey-face)"
      />
    </g>
  );
}
