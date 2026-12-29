import type { ReactNode } from 'react';
import type { CategoryId } from '@/features/catalogue/courses';
import { Ball, Bar, Disc, Ground, Label, Slab, Solid } from './materials';

/*
 * One object per category, drawn in a 520 by 440 box and about equally large.
 * Each shows a single small action once, then rests as the finished picture.
 * The timing is in art.css under "Category pictures".
 */

const ink = '#c5cfe0';

/** A total is worked out: the selection moves down, then a formula answers. */
function Sheet() {
  return (
    <>
      <Ground cx={268} cy={404} rx={220} ry={26} />
      <g transform="rotate(-3 260 200)">
        <Slab x={44} y={34} w={420} h={332} r={36} m="green" d={24} />
        <rect x="64" y="116" width="380" height="230" rx="20" fill="#fff" />
        <path
          d="M64 193H444M64 269H444M238 116V346"
          stroke="#dfe7e2"
          strokeWidth="3"
        />
        <Slab x={64} y={52} w={380} h={52} r={16} m="mint" d={0} />
        <g className="cat-formula">
          <Label x={86} y={87} size={25} fill="#0f6b35">
            =SUM(B2:B3)
          </Label>
        </g>
        <Bar x={88} y={147} w={104} h={14} fill={ink} />
        <Bar x={88} y={224} w={76} h={14} fill={ink} />
        <Label x={88} y={318} size={26}>
          Total
        </Label>
        <Label x={418} y={165} size={28} anchor="end">
          ₹500
        </Label>
        <Label x={418} y={241} size={28} anchor="end">
          ₹300
        </Label>
        <g className="cat-result">
          <path
            d="M239.5 270.5H440V324a18 18 0 0 1-18 18H239.5Z"
            fill="#d3f1df"
          />
          <Label x={418} y={320} size={32} fill="#0f6b35" anchor="end">
            ₹800
          </Label>
        </g>
        <g className="cat-pick">
          <rect
            x="238"
            y="269"
            width="203"
            height="75"
            rx="10"
            fill="none"
            stroke="#178a48"
            strokeWidth="6"
          />
          <circle
            cx="238"
            cy="343"
            r="8"
            fill="#178a48"
            stroke="#fff"
            strokeWidth="3"
          />
        </g>
      </g>
    </>
  );
}

/** A profile is completed: details arrive, the ring fills, a tick appears. */
function Profile() {
  return (
    <>
      <Ground cx={268} cy={404} rx={180} ry={26} />
      <g transform="rotate(3 260 200)">
        <Slab x={96} y={24} w={320} h={348} r={44} m="sky" d={24} />
        <circle cx="256" cy="150" r="84" fill="#fff" />
        <circle
          cx="256"
          cy="150"
          r="84"
          fill="none"
          stroke="#bdd4fc"
          strokeWidth="14"
        />
        <circle
          className="cat-ring"
          cx="256"
          cy="150"
          r="84"
          pathLength="1"
          fill="none"
          stroke="#2f6bf0"
          strokeWidth="14"
          strokeLinecap="round"
          transform="rotate(-90 256 150)"
        />
        {/* Shoulders end exactly on the inner edge of the ring. */}
        <path
          d="M200.3 202.500A58 50 0 0 1 311.7 202.500A76.5 76.5 0 0 1 200.3 202.500Z"
          fill="url(#art-blue-face)"
        />
        <path d="M244 150h24v14a12 12 0 0 1-24 0Z" fill="#b97a50" />
        <circle cx="256" cy="131" r="29" fill="#dba377" />
        <path
          d="M224 134C220 104 238 92 258 93C280 92 293 108 288 134C284 130 283 125 282 119C270 121 254 117 246 109C243 118 234 123 230 126Q229 131 224 134Z"
          fill="#20365f"
        />
        <g fill="#14264a">
          <circle cx="246" cy="133" r="2.8" />
          <circle cx="267" cy="133" r="2.8" />
        </g>
        <path
          d="M249 143q7.5 6 15 0"
          fill="none"
          stroke="#14264a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g className="cat-line cat-line-a">
          <Bar x={166} y={268} w={180} h={22} fill="#20365f" />
        </g>
        <g className="cat-line cat-line-b">
          <Bar x={196} y={308} w={120} h={16} fill="#9dbcf0" />
        </g>
        <g className="cat-done">
          <Disc cx={318} cy={210} r={32} m="blue" d={8} cast={3} />
          <path
            className="cat-tick"
            d="M303 211l11 11 20-23"
            pathLength="1"
            fill="none"
            stroke="#fff"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </>
  );
}

/** One question, one useful answer. */
function Conversation() {
  return (
    <>
      <g className="cat-prompt">
        <Solid
          m="blue"
          d={16}
          path="M206 40H432a36 36 0 0 1 36 36V134a36 36 0 0 1-8 23l12 22a6 6 0 0 1-6 9l-34-18H206a36 36 0 0 1-36-36V76a36 36 0 0 1 36-36Z"
        />
        <Label x={319} y={117} size={25} fill="#fff" anchor="middle">
          Why is the sky blue?
        </Label>
      </g>
      <g className="cat-reply">
        <Ground cx={258} cy={404} rx={200} ry={24} />
        <Solid
          m="sky"
          d={20}
          path="M86 214H380a40 40 0 0 1 40 40V330a40 40 0 0 1-40 40H92l-36 18a6 6 0 0 1-8-8l8-24a40 40 0 0 1-10-26V254a40 40 0 0 1 40-40Z"
        />
        <g className="cat-typing" fill="#2f6bf0">
          <circle cx="194" cy="292" r="12" />
          <circle cx="233" cy="292" r="12" />
          <circle cx="272" cy="292" r="12" />
        </g>
        <g className="cat-answer">
          <Label x={82} y={284} size={27}>
            Air scatters blue light
          </Label>
          <Label x={82} y={328} size={27}>
            more than red.
          </Label>
        </g>
      </g>
      <g className="cat-spark">
        <Solid
          m="honey"
          d={8}
          path="M60 170Q66 204 100 210Q66 216 60 250Q54 216 20 210Q54 204 60 170Z"
        />
      </g>
    </>
  );
}

/** A plain circle is moved into a landscape and becomes its sun. */
function Canvas() {
  return (
    <>
      <Ground cx={268} cy={404} rx={220} ry={26} />
      <g transform="rotate(-3 260 200)">
        <Slab x={44} y={34} w={420} h={332} r={36} m="white" d={24} />
        <rect x="64" y="54" width="380" height="292" rx="20" fill="#e4eeff" />
        <path
          d="M64 262Q150 176 254 244T444 214V326a20 20 0 0 1-20 20H84a20 20 0 0 1-20-20Z"
          fill="url(#art-mint-side)"
        />
        <path
          d="M64 306Q190 236 300 292T444 278V326a20 20 0 0 1-20 20H84a20 20 0 0 1-20-20Z"
          fill="url(#art-green-face)"
        />
        <path
          className="cat-guides"
          d="M254 54V346M64 146H444"
          stroke="#2563eb"
          strokeWidth="3"
          strokeDasharray="9 8"
        />
        <g className="cat-shape">
          <Ball cx={254} cy={146} r={56} m="honey" />
          <rect
            x="186"
            y="78"
            width="136"
            height="136"
            fill="none"
            stroke="#2563eb"
            strokeWidth="4"
          />
          {[
            [186, 78],
            [322, 78],
            [186, 214],
            [322, 214],
          ].map(([x, y]) => (
            <rect
              key={`${x} ${y}`}
              x={x! - 8}
              y={y! - 8}
              width="16"
              height="16"
              rx="4"
              fill="#fff"
              stroke="#2563eb"
              strokeWidth="4"
            />
          ))}
          <path
            transform="translate(284 172) scale(2.7)"
            d="M2 2.600v17.200c0 1 1.1 1.5 1.8.8l4-4 2.7 6.200c.2.6.9.8 1.4.6l2-.9c.6-.2.8-.9.6-1.400l-2.7-6.100h5.500c1 0 1.5-1.2.8-1.900L3.7 1.900C3 1.2 2 1.7 2 2.600Z"
            fill="#111827"
            stroke="#fff"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </>
  );
}

const pictures: Record<CategoryId, () => ReactNode> = {
  digital: Sheet,
  workplace: Profile,
  ai: Conversation,
  creative: Canvas,
};

export function CategoryArt({ category }: { category: CategoryId }) {
  const Picture = pictures[category];
  return (
    <svg
      aria-hidden
      viewBox="0 0 520 440"
      className="block h-auto w-full overflow-visible"
    >
      <Picture />
    </svg>
  );
}
