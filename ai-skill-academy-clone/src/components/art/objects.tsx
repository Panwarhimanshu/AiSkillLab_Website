import {
  Ball,
  Bar,
  Disc,
  Ground,
  Label,
  Layer,
  Slab,
  Solid,
  Tube,
  LineShadow,
} from './materials';
import { Pencil } from './Pencil';

/*
 * One object per featured course, each drawn in a 400 by 400 box. The category
 * scenes reuse them at other sizes.
 */

const ink = '#c5cfe0';

/** ChatGPT Fundamentals: an AI answer under inspection. */
export function AnswerObject() {
  return (
    <g>
      <Ground cx={200} cy={352} rx={170} />
      <Layer depth={4}>
        <g transform="rotate(-4 200 200)">
          <Solid
            m="blue"
            d={24}
            path="M94 58H290a44 44 0 0 1 44 44V206a44 44 0 0 1-44 44H168L118 296q-10 9-10-5V250H94a44 44 0 0 1-44-44V102a44 44 0 0 1 44-44Z"
          />
          <Bar x={86} y={96} w={150} h={14} fill="#dbe8ff" />
          <Bar x={86} y={126} w={206} h={14} fill="#a9c6ff" />
          <Slab x={80} y={156} w={132} h={34} r={12} m="honey" d={5} />
          <Bar x={94} y={168} w={88} h={10} fill="#8a5a0c" />
        </g>
      </Layer>
      <Layer depth={14} className="art-inspect">
        <Tube d="M296 288 L342 340" width={26} m="honey" />
        <circle cx="250" cy="236" r="62" fill="url(#art-glass)" />
        <Label x={250} y={262} size={74} fill="#2563eb" anchor="middle">
          ?
        </Label>
        <Tube d="M250 174a62 62 0 1 1-.1 0" width={17} m="navy" depth={9} />
        <path
          d="M208 224q8-28 34-32"
          fill="none"
          stroke="#fff"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.95"
        />
      </Layer>
    </g>
  );
}

/** Google Sheets: a budget with a total that adds itself up. */
export function SheetObject() {
  const bars = [
    { x: 236, h: 62, m: 'sky' },
    { x: 280, h: 106, m: 'blue' },
    { x: 324, h: 156, m: 'honey' },
  ] as const;

  return (
    <g>
      <Ground cx={206} cy={354} rx={178} />
      <Layer depth={4}>
        <g transform="rotate(-4 200 200)">
          <Slab x={44} y={62} w={262} h={258} r={34} m="green" d={24} />
          <Slab x={62} y={78} w={226} h={36} r={12} m="mint" d={0} />
          <Label x={76} y={103} size={19} fill="#0f6b35">
            =SUM(B2:B4)
          </Label>
          <rect x="62" y="124" width="226" height="178" rx="16" fill="#fff" />
          <path
            d="M62 168.500H288M62 213H288M62 257.500H288M150 124V302"
            stroke="#dfe7e2"
            strokeWidth="2.5"
          />
          <Bar x={78} y={141} w={46} fill={ink} />
          <Bar x={78} y={186} w={56} fill={ink} />
          <Bar x={78} y={230} w={38} fill={ink} />
          <Bar x={166} y={141} w={40} fill={ink} />
          <Bar x={166} y={186} w={52} fill={ink} />
          <Slab x={148} y={256} w={84} h={48} r={10} m="green" d={4} />
          <Label x={190} y={288} size={22} fill="#fff" anchor="middle">
            ₹800
          </Label>
        </g>
      </Layer>
      <Layer depth={14}>
        {bars.map(({ x, h, m }, index) => (
          <g
            key={m}
            className="art-grow"
            style={{ transitionDelay: `${index * 70}ms` }}
          >
            <Slab x={x} y={340 - h} w={36} h={h} r={10} m={m} d={12} cast={4} />
          </g>
        ))}
      </Layer>
    </g>
  );
}

/** Gmail: a finished message on its way out. */
export function EnvelopeObject() {
  return (
    <g>
      <Ground cx={204} cy={352} rx={176} />
      <Layer depth={4}>
        <Slab x={52} y={140} w={292} h={190} r={34} m="blue" d={24} />
        <path
          d="M66 156 L176 60q22-19 44 0L330 156Z"
          fill="url(#art-blue-side)"
        />
        <path
          d="M84 156 L180 74q18-15 36 0L312 156Z"
          fill="#122f7c"
          opacity="0.45"
        />
        <g className="art-letter">
          <Slab x={88} y={64} w={220} h={190} r={18} m="white" d={5} cast={4} />
          <Bar x={112} y={92} w={92} h={13} fill="#2f6bf0" />
          <Bar x={112} y={120} w={170} fill={ink} />
          <Bar x={112} y={140} w={148} fill={ink} />
          <Bar x={112} y={160} w={160} fill={ink} />
        </g>
        <path
          d="M52 176q0-14 12-6L180 246q18 12 36 0L332 170q12-8 12 6V296a34 34 0 0 1-34 34H86a34 34 0 0 1-34-34Z"
          fill="url(#art-blue-face)"
        />
        <path
          d="M54 172q2-8 10-2L180 246q18 12 36 0L332 170"
          fill="none"
          stroke="#cfe0ff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.8"
        />
      </Layer>
      <Layer depth={14}>
        <Disc cx={324} cy={300} r={44} m="green" d={12} cast={6} />
        <path
          d="M303 300 L346 281 L331 322 L322 306Z"
          fill="#fff"
          stroke="#fff"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M322 306 L345 282" stroke="#178a48" strokeWidth="3" />
      </Layer>
    </g>
  );
}

/** Google Forms: a sign-up sheet being answered. */
export function FormObject() {
  return (
    <g>
      <Ground cx={196} cy={360} rx={158} />
      <Layer depth={4}>
        <g transform="rotate(4 200 200)">
          <Slab x={72} y={48} w={238} h={288} r={34} m="ivory" d={24} />
          <Slab x={92} y={76} w={198} h={242} r={16} m="white" d={5} cast={3} />
          <Slab x={142} y={30} w={98} h={42} r={16} m="navy" d={9} cast={4} />
          <Bar x={112} y={102} w={120} h={14} fill="#20365f" />
          <circle
            cx="124"
            cy="150"
            r="11"
            fill="none"
            stroke={ink}
            strokeWidth="5"
          />
          <Bar x={146} y={145} w={96} h={10} fill={ink} />
          <Slab x={106} y={174} w={170} h={44} r={14} m="blue" d={6} cast={3} />
          <circle cx="126" cy="196" r="10" fill="#fff" />
          <circle cx="126" cy="196" r="5" fill="#2563eb" />
          <Bar x={146} y={191} w={104} h={10} fill="#dbe8ff" />
          <circle
            cx="124"
            cy="244"
            r="11"
            fill="none"
            stroke={ink}
            strokeWidth="5"
          />
          <Bar x={146} y={239} w={72} h={10} fill={ink} />
          <Bar x={112} y={280} w={60} h={10} fill={ink} />
        </g>
      </Layer>
      <Layer depth={16} className="art-write">
        <g transform="translate(196 282) rotate(-38) scale(1.02)">
          <LineShadow d="M6 20 L180 26" width={16} />
          <Pencil />
        </g>
      </Layer>
    </g>
  );
}

/** Canva: an event poster in the middle of being laid out. */
export function PosterObject() {
  return (
    <g>
      <Ground cx={196} cy={360} rx={158} />
      <Layer depth={4}>
        <g transform="rotate(-5 200 200)">
          <Slab x={76} y={34} w={220} h={296} r={26} m="white" d={22} />
          {/* Outlines end at the picture's edge. Clipping would stall scrolling. */}
          <rect
            x="92"
            y="50"
            width="188"
            height="176"
            rx="14"
            fill="url(#art-sky-face)"
          />
          <Ball cx={226} cy={102} r={32} m="honey" />
          <path
            d="M92 175.8Q136.4 129.5 184 170Q231.2 210.2 280 160.2V212a14 14 0 0 1-14 14H106a14 14 0 0 1-14-14Z"
            fill="url(#art-green-face)"
          />
          <path
            d="M93 217Q155.4 176.6 208 202Q250.4 222.5 280 207.7V212a14 14 0 0 1-14 14H106a14 14 0 0 1-13-9Z"
            fill="url(#art-blue-face)"
          />
          <Label x={94} y={264} size={31}>
            Design day
          </Label>
          <Bar x={94} y={280} w={126} h={10} fill={ink} />
          <Bar x={94} y={299} w={84} h={10} fill={ink} />
        </g>
      </Layer>
      <Layer depth={10} className="art-select">
        <rect
          x="174"
          y="44"
          width="96"
          height="92"
          fill="none"
          stroke="#2563eb"
          strokeWidth="4"
        />
        {[
          [174, 44],
          [270, 44],
          [174, 136],
          [270, 136],
        ].map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={x! - 7}
            y={y! - 7}
            width="14"
            height="14"
            rx="4"
            fill="#fff"
            stroke="#2563eb"
            strokeWidth="3.5"
          />
        ))}
        <Solid
          m="navy"
          d={7}
          path="M276 142 L276 196 L290 184 L300 206 L313 200 L303 179 L321 177Z"
        />
      </Layer>
      <Layer depth={16}>
        <Disc cx={310} cy={322} r={26} m="honey" d={9} cast={5} />
        <Disc cx={262} cy={334} r={26} m="green" d={9} cast={5} />
        <Disc cx={340} cy={276} r={26} m="blue" d={9} cast={5} />
      </Layer>
    </g>
  );
}

/** LinkedIn: a profile whose claims are backed up. */
export function ProfileObject() {
  return (
    <g>
      <Ground cx={204} cy={352} rx={176} />
      <Layer depth={4}>
        <g transform="rotate(-4 200 200)">
          <Slab x={48} y={66} w={274} h={246} r={34} m="white" d={24} />
          <path
            d="M64 100a18 18 0 0 1 18-18H288a18 18 0 0 1 18 18V148H64Z"
            fill="url(#art-sky-face)"
          />
          <Disc cx={122} cy={148} r={42} m="ivory" d={6} cast={3} />
          <path
            d="M94.2 173.9A34 28 0 0 1 149.8 173.9A38 38 0 0 1 94.2 173.9Z"
            fill="url(#art-blue-face)"
          />
          <Ball cx={122} cy={142} r={17} m="navy" />
          <Bar x={78} y={212} w={130} h={15} fill="#20365f" />
          <Bar x={78} y={240} w={196} h={10} fill={ink} />
          <Bar x={78} y={260} w={150} h={10} fill={ink} />
        </g>
      </Layer>
      <Layer depth={16}>
        <Tube
          d="M262 254V238q0-12 12-12h28q12 0 12 12V254"
          width={11}
          m="navy"
        />
        <Slab x={222} y={250} w={134} h={92} r={20} m="blue" d={16} cast={6} />
        <path
          d="M223 288q66 24 132 0"
          fill="none"
          stroke="#1a47b8"
          strokeWidth="5"
        />
        <Slab x={277} y={286} w={24} h={24} r={7} m="honey" d={4} />
      </Layer>
      <Layer depth={20}>
        <Disc cx={312} cy={92} r={34} m="green" d={10} cast={6} />
        <path
          d="M297 93 L308 104 L328 82"
          fill="none"
          stroke="#fff"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Layer>
    </g>
  );
}
