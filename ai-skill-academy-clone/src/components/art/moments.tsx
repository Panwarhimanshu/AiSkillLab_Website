import { CourseIcon } from '@/components/icons/CourseIcon';
import type { CourseId } from '@/features/catalogue/courses';
import {
  Ball,
  Bar,
  Ground,
  Label,
  Layer,
  Slab,
  Solid,
  Tube,
} from './materials';
import { Pencil } from './Pencil';

const HERO_LINE = 'M8 24C92 6 214 4 342 18';

/** One pencil stroke with a shaded and a lit edge. */
function PencilLine({ path, className }: { path: string; className?: string }) {
  const line = {
    d: path,
    className,
    pathLength: 1,
    fill: 'none',
    strokeLinecap: 'round',
  } as const;
  return (
    <>
      <path
        {...line}
        stroke="#1a47b8"
        strokeWidth="11"
        transform="translate(2 4)"
      />
      <path {...line} stroke="#2f6bf0" strokeWidth="11" />
      <path
        {...line}
        stroke="#8bb2ff"
        strokeWidth="3"
        transform="translate(-1 -2)"
      />
    </>
  );
}

/** Hero: a pencil draws the line under "By doing." */
export function PencilUnderline() {
  return (
    <svg
      aria-hidden
      data-scene="first-line"
      viewBox="0 0 360 40"
      className="pointer-events-none absolute top-[84%] left-0 w-full overflow-visible"
    >
      <PencilLine path={HERO_LINE} className="hero-stroke" />
      <g className="hero-pencil">
        <g transform="rotate(-40) scale(0.62)">
          <Pencil />
        </g>
      </g>
    </svg>
  );
}

/** Featured courses: the line the same pencil draws next. */
export function HeadingUnderline() {
  return (
    <svg
      aria-hidden
      data-scene="next-line"
      viewBox="0 0 360 40"
      className="next-line pointer-events-none absolute top-[86%] left-0 w-full overflow-visible"
    >
      <PencilLine path="M8 20C84 7 176 25 246 14S322 9 346 15" />
    </svg>
  );
}

const campus = {
  fill: 'none',
  stroke: '#bfcfea',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function Tree({ x, h }: { x: number; h: number }) {
  return (
    <path
      d={`M${x} 238V${238 - h * 0.5}m0 14l12-10m-12 26l-12-10M${x} ${238 - h}c22 0 32 16 28 32 10 16-6 30-28 28-22 2-38-12-28-28-4-16 6-32 28-32Z`}
    />
  );
}

/** Fine line art for the bottom corners of the hero. */
export function CampusLeft({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      data-scene="campus"
      viewBox="0 0 560 240"
      className={className}
      {...campus}
    >
      <path d="M0 238H560" />
      <path d="M70 238V118H290V238M60 118H300L180 62Z" />
      <circle cx="180" cy="96" r="11" />
      <path d="M180 90v6l5 3" />
      {[96, 142, 188, 234].map((x) => (
        <path key={x} d={`M${x} 238V164a15 15 0 0 1 30 0V238`} />
      ))}
      <path d="M70 136H290M44 238V226H316V238" />
      <path d="M300 238V150H412V238M318 172h22v20h-22ZM372 172h22v20h-22ZM318 206h22v20h-22ZM372 206h22v20h-22Z" />
      <Tree x={30} h={92} />
      <Tree x={452} h={78} />
      <Tree x={500} h={56} />
    </svg>
  );
}

export function CampusRight({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      data-scene="campus"
      viewBox="0 0 560 240"
      className={className}
      {...campus}
    >
      <path d="M0 238H560" />
      <path d="M250 238V96H360V238M360 238V136H510V238" />
      <path d="M250 96 305 58 360 96M305 58V30l24 8-24 9" />
      {[112, 146, 180].map((y) => (
        <path key={y} d={`M268 ${y}h24v18h-24ZM318 ${y}h24v18h-24Z`} />
      ))}
      <path d="M294 238V214a11 11 0 0 1 22 0V238" />
      {[154, 188].map((y) => (
        <path
          key={y}
          d={`M378 ${y}h30v18h-30ZM420 ${y}h30v18h-30ZM462 ${y}h30v18h-30Z`}
        />
      ))}
      <path d="M120 238V206M196 238V206M108 206H208M112 192H204" />
      <Tree x={78} h={62} />
      <Tree x={226} h={84} />
      <Tree x={536} h={96} />
    </svg>
  );
}

/** Trust: a learner's draft with a trainer's note on it. Fictional content. */
export function ReviewedWork() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 500"
      className="size-full overflow-visible"
    >
      <Ground cx={300} cy={458} rx={250} ry={32} />
      <Layer depth={5}>
        <g transform="rotate(-3 260 240)">
          <Slab x={58} y={44} w={376} h={370} r={34} m="white" d={24} />
          <Label x={92} y={96} size={17} fill="#526077">
            Draft enquiry
          </Label>
          <Label x={92} y={134} size={25}>
            Tuition for the 12-month
          </Label>
          <Label x={92} y={166} size={25}>
            programme
          </Label>
          {[196, 218, 240].map((y, index) => (
            <Bar
              key={y}
              x={92}
              y={y}
              w={[296, 268, 212][index]!}
              fill="#c5cfe0"
            />
          ))}
          <Slab x={82} y={266} w={318} h={48} r={13} m="honey" d={6} />
          <Label x={100} y={297} size={19} fill="#5f3f05">
            How much is the fee?
          </Label>
          <Bar x={92} y={340} w={244} fill="#c5cfe0" />
          <Bar x={92} y={362} w={150} fill="#c5cfe0" />
        </g>
      </Layer>
      <Layer depth={14}>
        <g className="art-note">
          <Solid
            m="blue"
            d={14}
            path="M356 316H550a28 28 0 0 1 28 28V396a28 28 0 0 1-28 28H356a28 28 0 0 1-28-28V360L304 330q-4-10 8-10Z"
          />
          <Label x={352} y={362} size={20} fill="#fff">
            Good. Which intake?
          </Label>
          <Label x={352} y={392} size={20} fill="#fff">
            Name the month.
          </Label>
        </g>
      </Layer>
      <Layer depth={20}>
        <g transform="translate(420 250) rotate(-42) scale(0.86)">
          <Pencil />
        </g>
      </Layer>
    </svg>
  );
}

/** FAQ: a question on its way to becoming a conversation. */
export function QuestionObject() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 460 420"
      className="size-full overflow-visible"
    >
      <Ground cx={220} cy={392} rx={170} ry={24} />
      <Layer depth={10}>
        <Slab x={276} y={64} w={150} h={84} r={30} m="white" d={14} cast={7} />
        {[316, 351, 386].map((x) => (
          <circle key={x} cx={x} cy={106} r={8} fill="#2f6bf0" />
        ))}
      </Layer>
      <Layer depth={5}>
        <Tube
          d="M128 146C128 66 262 58 262 144C262 206 194 204 194 268"
          width={58}
          m="blue"
          depth={28}
        />
        <Ball cx={204} cy={350} r={36} m="blue" />
      </Layer>
      <Layer depth={16}>
        <Slab x={24} y={232} w={134} h={74} r={28} m="green" d={14} cast={7} />
        <Bar x={48} y={254} w={86} h={11} fill="#d7f5e2" />
        <Bar x={48} y={276} w={54} h={11} fill="#d7f5e2" />
      </Layer>
    </svg>
  );
}

/** Pricing: every tile is a real course. Flat tiles are not ready yet. */
export function CourseTiles({
  ids,
  ready,
  columns,
}: {
  ids: readonly CourseId[];
  ready: ReadonlySet<CourseId>;
  columns: number;
}) {
  const size = 60;
  const pitch = 74;
  const lines = Math.ceil(ids.length / columns);
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${columns * pitch} ${lines * pitch}`}
      className="size-full overflow-visible"
    >
      {ids.map((id, index) => {
        const x = (index % columns) * pitch + 3;
        const y = Math.floor(index / columns) * pitch + 2;
        const isReady = ready.has(id);
        return (
          <g key={id}>
            <Slab
              x={x}
              y={y}
              w={size}
              h={size}
              r={17}
              m={isReady ? 'white' : 'sky'}
              d={isReady ? 9 : 2}
            />
            <svg x={x + 10} y={y + 10} width={40} height={40}>
              <CourseIcon id={id} />
            </svg>
          </g>
        );
      })}
    </svg>
  );
}
