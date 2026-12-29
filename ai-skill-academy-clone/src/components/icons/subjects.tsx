import type { ReactNode } from 'react';
import {
  Ball,
  Bar,
  Disc,
  Ground,
  Slab,
  Tube,
  type Material,
} from '@/components/art/materials';
import { Pencil } from '@/components/art/Pencil';
import type { CourseId } from '@/features/catalogue/courses';

/*
 * Original objects for subjects that belong to no single product. Each is
 * drawn in a 400 by 400 box with few, large parts, so it also works at 32px.
 */

const ink = '#c5cfe0';

function Tick({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      d="M-15 1 -4 12 16 -11"
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="none"
      stroke="#fff"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Head and shoulders. */
function Person({
  x,
  y,
  s = 1,
  m,
}: {
  x: number;
  y: number;
  s?: number;
  m: Material;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-46 62q0-50 46-50t46 50Z" fill={`url(#art-${m}-face)`} />
      <Ball cx={0} cy={-18} r={27} m={m} />
    </g>
  );
}

/** Customer cards, one of them looked after. */
function CrmObject() {
  return (
    <g>
      <Ground cx={206} cy={344} rx={164} />
      <Slab x={98} y={50} w={226} h={196} r={36} m="sky" d={18} />
      <Slab x={62} y={92} w={236} h={210} r={38} m="white" d={22} cast={6} />
      <Person x={130} y={172} s={1.05} m="blue" />
      <Bar x={194} y={146} w={78} h={18} fill="#20365f" />
      <Bar x={194} y={182} w={56} h={14} fill={ink} />
      <Bar x={86} y={258} w={56} h={18} fill="#26ad5e" />
      <Bar x={152} y={258} w={56} h={18} fill="#26ad5e" />
      <Bar x={218} y={258} w={56} h={18} fill={ink} />
      <Disc cx={300} cy={118} r={44} m="green" d={12} cast={5} />
      <Tick x={300} y={118} s={1.25} />
    </g>
  );
}

/** Stock, an order and its invoice, joined up. */
function ErpObject() {
  return (
    <g>
      <Ground cx={208} cy={346} rx={168} />
      <Slab x={150} y={48} w={168} h={214} r={28} m="white" d={20} />
      <Bar x={176} y={80} w={84} h={18} fill="#20365f" />
      <Bar x={176} y={116} w={116} h={13} fill={ink} />
      <Bar x={176} y={142} w={92} h={13} fill={ink} />
      <Slab x={54} y={166} w={164} h={146} r={26} m="honey" d={24} cast={6} />
      <path d="M116 167h40v62l-20-14-20 14Z" fill="#fff6dd" opacity="0.9" />
      <Bar x={76} y={274} w={56} h={14} fill="#a9720f" />
      <Slab x={240} y={222} w={94} h={94} r={26} m="blue" d={18} cast={6} />
      <path
        d="M264 290v-18M287 290v-42M310 290v-30"
        stroke="#fff"
        strokeWidth="13"
        strokeLinecap="round"
      />
    </g>
  );
}

/** A lesson with its progress, under a graduation cap. */
function LmsObject() {
  return (
    <g>
      <Ground cx={206} cy={346} rx={166} />
      <Slab x={62} y={118} w={264} h={188} r={36} m="blue" d={24} />
      <Slab x={84} y={138} w={220} h={148} r={22} m="white" d={0} />
      <Disc cx={194} cy={208} r={32} m="green" d={8} />
      <path
        d="M186 194v28l24-14Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <Bar x={106} y={256} w={176} h={14} fill={ink} />
      <Bar x={106} y={256} w={112} h={14} fill="#26ad5e" />
      <path d="M144 88v38q50 28 100 0V88Z" fill="url(#art-navy-side)" />
      <path
        d="M194 116 92 76l102-40 102 40Z"
        transform="translate(4 9)"
        fill="#070e1f"
        stroke="#070e1f"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M194 116 92 76l102-40 102 40Z"
        fill="url(#art-navy-face)"
        stroke="#20365f"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <Tube d="M194 76 284 88V122" width={7} m="honey" depth={3} />
      <Ball cx={284} cy={130} r={13} m="honey" />
    </g>
  );
}

/** A prompt with one precise condition, ready to send. */
function PromptObject() {
  return (
    <g>
      <Ground cx={206} cy={346} rx={168} />
      <Slab x={54} y={72} w={272} h={230} r={44} m="navy" d={24} />
      <Tube d="M92 116 118 140 92 164" width={17} m="green" depth={6} />
      <Bar x={144} y={132} w={138} h={18} fill="#dbe8ff" />
      <Slab x={84} y={186} w={170} h={42} r={16} m="honey" d={6} />
      <Bar x={104} y={199} w={118} h={15} fill="#8a5a0c" />
      <Bar x={88} y={254} w={104} h={18} fill="#5d78ad" />
      <Disc cx={296} cy={276} r={46} m="blue" d={14} cast={6} />
      <path
        d="M296 298v-42M277 273l19-19 19 19"
        fill="none"
        stroke="#fff"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** A CV, with a match found in it. */
function JobSearchObject() {
  return (
    <g>
      <Ground cx={200} cy={350} rx={160} />
      <Slab x={76} y={42} w={212} h={270} r={32} m="white" d={22} />
      <Slab x={100} y={68} w={74} h={78} r={22} m="sky" d={0} />
      <Person x={137} y={104} s={0.62} m="blue" />
      <Bar x={192} y={82} w={72} h={17} fill="#20365f" />
      <Bar x={192} y={114} w={50} h={13} fill={ink} />
      <Bar x={100} y={176} w={160} h={13} fill={ink} />
      <Bar x={100} y={204} w={96} h={13} fill={ink} />
      <Bar x={100} y={268} w={70} h={13} fill={ink} />
      <Tube d="M284 276 330 326" width={26} m="honey" />
      <circle cx="240" cy="232" r="56" fill="url(#art-glass)" />
      <path
        d="M216 233 233 250 266 214"
        fill="none"
        stroke="#178a48"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Tube d="M240 176a56 56 0 1 1-.1 0" width={17} m="navy" depth={9} />
    </g>
  );
}

/** A slide on a stand. */
function PresentationObject() {
  return (
    <g>
      <Ground cx={204} cy={350} rx={150} />
      <Tube d="M194 268 132 340M194 268 256 340" width={15} m="navy" />
      <Slab x={52} y={66} w={284} h={204} r={28} m="white" d={20} />
      <Slab x={40} y={46} w={308} h={36} r={18} m="navy" d={12} />
      <Bar x={82} y={112} w={98} h={20} fill="#20365f" />
      <Bar x={82} y={148} w={72} h={14} fill={ink} />
      <Bar x={82} y={174} w={86} h={14} fill={ink} />
      <Slab x={204} y={184} w={30} h={56} r={9} m="sky" d={7} />
      <Slab x={244} y={152} w={30} h={88} r={9} m="blue" d={7} />
      <Slab x={284} y={116} w={30} h={124} r={9} m="honey" d={7} />
    </g>
  );
}

/** Ready-made blocks. The last one is about to click into place. */
function NoCodeObject() {
  const blocks = [
    { x: 58, y: 196, m: 'blue' },
    { x: 184, y: 196, m: 'green' },
    { x: 58, y: 76, m: 'sky' },
  ] as const;
  const studs = (x: number, y: number, m: Material) => (
    <>
      <Slab x={x + 16} y={y - 14} w={30} h={24} r={8} m={m} d={0} />
      <Slab x={x + 66} y={y - 14} w={30} h={24} r={8} m={m} d={0} />
    </>
  );
  return (
    <g>
      <Ground cx={200} cy={344} rx={164} />
      {blocks.map(({ x, y, m }) => (
        <g key={m}>
          {studs(x, y, m)}
          <Slab x={x} y={y} w={114} h={106} r={24} m={m} d={20} />
        </g>
      ))}
      <Bar x={82} y={236} w={66} h={15} fill="#dbe8ff" />
      <Bar x={82} y={262} w={42} h={15} fill="#a9c6ff" />
      <Tick x={241} y={248} s={1.6} />
      <circle cx="115" cy="128" r="22" fill="#2f6bf0" />
      <g transform="rotate(9 260 110)">
        {studs(206, 48, 'honey')}
        <Slab x={206} y={48} w={114} h={106} r={24} m="honey" d={20} cast={7} />
        <path
          d="M263 78v46M240 101h46"
          stroke="#fff"
          strokeWidth="15"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/** A picture being drawn. */
function VisualObject() {
  return (
    <g>
      <Ground cx={200} cy={348} rx={166} />
      <Slab x={52} y={62} w={274} h={240} r={38} m="white" d={24} />
      <rect
        x="74"
        y="84"
        width="230"
        height="196"
        rx="22"
        fill="url(#art-sky-face)"
      />
      <Ball cx={236} cy={136} r={29} m="honey" />
      <path
        d="M74 246 132 178q15-15 30 0L252 280H96a22 22 0 0 1-22-22Z"
        fill="url(#art-blue-face)"
      />
      <path
        d="M168 280 230 218q14-12 28 0L304 256V258A22 22 0 0 1 282 280Z"
        fill="url(#art-green-face)"
      />
      <g transform="translate(206 268) rotate(-40) scale(0.98)">
        <Pencil />
      </g>
    </g>
  );
}

/** A microphone and the sound it picks up. */
function VoiceObject() {
  return (
    <g>
      <Ground cx={200} cy={350} rx={156} />
      <Tube d="M194 268v62M144 334H244" width={18} m="navy" />
      <Tube
        d="M116 178v14q0 78 78 78t78-78v-14"
        width={17}
        m="navy"
        depth={8}
      />
      <Slab x={144} y={42} w={100} h={190} r={50} m="honey" d={20} />
      <path
        d="M168 104h52M168 132h52M168 160h52"
        stroke="#a9720f"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <Tube d="M76 134v66" width={18} m="blue" depth={7} />
      <Tube d="M40 154v26" width={18} m="blue" depth={7} />
      <Tube d="M312 134v66" width={18} m="green" depth={7} />
      <Tube d="M348 154v26" width={18} m="green" depth={7} />
    </g>
  );
}

/** One thing happens, and two others follow. */
function WorkflowObject() {
  return (
    <g>
      <Ground cx={206} cy={346} rx={166} />
      <Tube
        d="M130 184H200Q222 184 222 162V128Q222 106 244 106H272M200 184Q222 184 222 206V244Q222 266 244 266H272"
        width={17}
        m="navy"
        depth={7}
      />
      <Slab x={42} y={126} w={122} h={122} r={34} m="blue" d={22} />
      <path
        d="M112 152 82 194H102L95 222 126 180H106Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <Slab x={250} y={50} w={102} h={102} r={30} m="green" d={20} />
      <Tick x={301} y={101} s={1.5} />
      <Slab x={250} y={212} w={102} h={102} r={30} m="honey" d={20} />
      <path
        d="M276 246H326V282H276ZM278 248 301 267 324 248"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

/** A code window with its test passing. */
function CodingObject() {
  return (
    <g>
      <Ground cx={206} cy={346} rx={168} />
      <Slab x={50} y={62} w={280} h={238} r={38} m="navy" d={24} />
      <circle cx="84" cy="92" r="8" fill="#5d78ad" />
      <circle cx="108" cy="92" r="8" fill="#5d78ad" />
      <Tube d="M136 142 96 180 136 218" width={18} m="sky" depth={6} />
      <Tube d="M244 142 284 180 244 218" width={18} m="sky" depth={6} />
      <Tube d="M208 132 172 228" width={18} m="honey" depth={6} />
      <Bar x={86} y={256} w={112} h={15} fill="#5d78ad" />
      <Disc cx={302} cy={282} r={44} m="green" d={13} cast={6} />
      <Tick x={302} y={282} s={1.25} />
    </g>
  );
}

export const subjects: Partial<Record<CourseId, () => ReactNode>> = {
  'crm-fundamentals': CrmObject,
  'erp-fundamentals': ErpObject,
  'lms-fundamentals': LmsObject,
  'prompt-engineering': PromptObject,
  'ai-job-search': JobSearchObject,
  'presentation-making': PresentationObject,
  'no-code-productivity': NoCodeObject,
  'ai-visual-generation': VisualObject,
  'ai-voice-audio': VoiceObject,
  'workflow-automation': WorkflowObject,
  'ai-assisted-coding': CodingObject,
};
