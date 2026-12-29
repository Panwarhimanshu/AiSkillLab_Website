import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import { Bar, Disc, Ground, Label, Layer, Slab } from './materials';

/** Sample only: no name, number, date or code that could pass as real. */
export function Certificate() {
  return (
    <g>
      <Slab x={0} y={0} w={330} h={232} r={24} m="ivory" d={18} cast={10} />
      <rect
        x="16"
        y="16"
        width="298"
        height="200"
        rx="14"
        fill="none"
        stroke="#2f6bf0"
        strokeWidth="2.5"
        opacity="0.6"
      />
      <Label x={36} y={58} size={26}>
        Certificate
      </Label>
      <Bar x={36} y={78} w={96} h={8} fill="#cdbd9c" />
      <Bar x={36} y={106} w={174} h={16} fill="#20365f" />
      <Bar x={36} y={136} w={204} h={8} fill="#cdbd9c" />
      <Bar x={36} y={154} w={164} h={8} fill="#cdbd9c" />
      <Slab x={34} y={176} w={96} h={28} r={9} m="honey" d={4} />
      <Label x={82} y={196} size={15} fill="#5f3f05" anchor="middle">
        SAMPLE
      </Label>
      <path
        d="M244 176l-12 50 24-12 6-30ZM282 176l14 48-24-10-8-30Z"
        fill="#1a47b8"
      />
      <Disc cx={262} cy={162} r={36} m="blue" d={8} cast={3} />
      <path
        d="M247 162l11 11 20-22"
        fill="none"
        stroke="#fff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function Stage({ on, children }: { on: boolean; children: ReactNode }) {
  return <g className={cn('art-stage', on && 'is-on')}>{children}</g>;
}

const rows = [
  ['Groceries', '₹500'],
  ['Bus pass', '₹300'],
] as const;

/** One budget sheet growing from a lesson into certified work. */
export function BudgetScene({ step }: { step: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 640 520"
      className="size-full overflow-visible"
    >
      <Ground cx={326} cy={468} rx={270} ry={34} />
      <Layer depth={5}>
        <g className={cn('art-budget', step === 3 && 'is-behind')}>
          <Slab x={58} y={48} w={424} h={372} r={40} m="green" d={28} />
          <Slab x={82} y={70} w={376} h={54} r={16} m="mint" d={0} />
          <rect x="82" y="136" width="376" height="262" rx="20" fill="#fff" />
          <path
            d={`M82 201H458M82 266H458M82 331H458M276 136V398`}
            stroke="#dfe7e2"
            strokeWidth="3"
          />
          {rows.map(([name, amount], index) => (
            <g key={name}>
              <Label x={104} y={177 + index * 65} size={23}>
                {name}
              </Label>
              <Label x={436} y={177 + index * 65} size={23} anchor="end">
                {amount}
              </Label>
            </g>
          ))}

          <Label x={104} y={105} size={24} fill="#0f6b35">
            {step === 0 ? '=SUM(' : '=SUM(B2:B3)'}
          </Label>

          <Stage on={step === 0}>
            <rect
              x="280"
              y="140"
              width="174"
              height="122"
              rx="12"
              fill="#f8be4a"
              opacity="0.22"
            />
            <rect
              x="280"
              y="140"
              width="174"
              height="122"
              rx="12"
              fill="none"
              stroke="#e39f25"
              strokeWidth="5"
              strokeDasharray="12 9"
              strokeLinecap="round"
            />
          </Stage>
          <Stage on={step <= 1}>
            <Label x={104} y={307} size={23}>
              Total
            </Label>
          </Stage>
          <Stage on={step === 0}>
            <Label x={436} y={309} size={28} fill="#9aa5b8" anchor="end">
              ?
            </Label>
          </Stage>
          <Stage on={step === 1}>
            <Slab
              x={286}
              y={272}
              w={164}
              h={54}
              r={14}
              m="green"
              d={7}
              cast={4}
            />
            <Label x={368} y={308} size={28} fill="#fff" anchor="middle">
              ₹800
            </Label>
          </Stage>
          <Stage on={step >= 2}>
            <Label x={104} y={307} size={23}>
              Phone
            </Label>
            <Label x={436} y={307} size={23} anchor="end">
              ₹250
            </Label>
            <Label x={104} y={373} size={23}>
              Total
            </Label>
            <Slab x={286} y={339} w={164} h={50} r={14} m="green" d={6} />
            <Label x={368} y={373} size={26} fill="#fff" anchor="middle">
              ₹1,050
            </Label>
          </Stage>
        </g>
      </Layer>

      <Layer depth={14}>
        <Stage on={step === 0}>
          <Slab
            x={466}
            y={178}
            w={168}
            h={62}
            r={22}
            m="navy"
            d={12}
            cast={7}
          />
          <Label x={550} y={217} size={22} fill="#fff" anchor="middle">
            Add these
          </Label>
        </Stage>
        <Stage on={step === 1}>
          <Disc cx={520} cy={284} r={46} m="blue" d={14} cast={7} />
          <path
            d="M499 285l15 15 27-30"
            fill="none"
            stroke="#fff"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Stage>
        <Stage on={step === 2}>
          <Slab x={468} y={352} w={40} h={92} r={12} m="sky" d={14} cast={6} />
          <Slab
            x={518}
            y={296}
            w={40}
            h={148}
            r={12}
            m="blue"
            d={14}
            cast={6}
          />
          <Slab
            x={568}
            y={234}
            w={40}
            h={210}
            r={12}
            m="honey"
            d={14}
            cast={6}
          />
        </Stage>
        <g className={cn('art-award', step === 3 && 'is-on')}>
          <g transform="translate(196 176) rotate(-5) scale(1.16)">
            <Certificate />
          </g>
        </g>
      </Layer>
    </svg>
  );
}
