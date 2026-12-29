import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { click, defineActivity } from '../activity';

export const pages = [
  { name: 'Violet', fill: '#5a3fe0', ink: '#ffffff' },
  { name: 'Turquoise', fill: '#0b7a75', ink: '#ffffff' },
  { name: 'Sky', fill: '#bfeef7', ink: '#14213d' },
  { name: 'Navy', fill: '#14213d', ink: '#ffffff' },
  { name: 'Lilac', fill: '#ddd3ff', ink: '#2c1a78' },
] as const;
export const blank = { fill: '#eef0f4', ink: '#334155' };

const graphicFills = [
  { name: 'Aqua', fill: '#2fd3d6' },
  { name: 'Orchid', fill: '#b79bff' },
  { name: 'Coral', fill: '#ff8a70' },
  { name: 'Lemon', fill: '#ffd34d' },
  { name: 'White', fill: '#ffffff' },
] as const;

const fonts = [
  {
    id: 'bold',
    name: 'Bold headline',
    style: {
      fontFamily: 'var(--font-heading)',
      fontWeight: 700,
      lineHeight: 0.66,
    },
    size: 21.8,
    sample: 'var(--text-xl)',
  },
  {
    id: 'serif',
    name: 'Serif headline',
    style: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      fontWeight: 700,
      lineHeight: 1.1,
    },
    size: 12.8,
    sample: '1.25rem',
  },
  {
    id: 'mono',
    name: 'Typewriter headline',
    style: {
      fontFamily: "Consolas, 'Courier New', monospace",
      fontWeight: 700,
      lineHeight: 1.1,
    },
    size: 14.4,
    sample: '1.25rem',
  },
] as const;
const plain = {
  style: { fontFamily: 'var(--font-sans)', fontWeight: 400, lineHeight: 0.66 },
  size: 19.5,
};

const layouts = [
  { id: 'corner', name: 'Graphic in the corner' },
  { id: 'centre', name: 'Graphic on top' },
] as const;

type State = {
  page: number | null;
  graphic: number;
  font: (typeof fonts)[number]['id'] | null;
  layout: (typeof layouts)[number]['id'];
  layoutChanged: boolean;
  selected: 'headline' | 'graphic' | null;
  headline: string;
};
type Action =
  | { type: 'colour'; index: number }
  | { type: 'font'; id: (typeof fonts)[number]['id'] }
  | { type: 'layout'; id: (typeof layouts)[number]['id'] }
  | { type: 'select'; layer: State['selected'] }
  | { type: 'write'; text: string };

/** Layer positions in poster widths. The poster is 100 by 125. */
const positions = {
  corner: {
    text: 'translate(8cqw, 10cqw)',
    graphic: 'translate(33cqw, 56cqw) scale(1)',
  },
  centre: {
    text: 'translate(8cqw, 77cqw)',
    graphic: 'translate(19cqw, 6cqw) scale(1.02) rotate(-8deg)',
  },
};

export const canvaActivity = defineActivity<State, Action>({
  initial: {
    page: null,
    graphic: 0,
    font: null,
    layout: 'corner',
    layoutChanged: false,
    selected: null,
    headline: 'AI\nWORKSHOP',
  },
  reduce: (state, action) => {
    switch (action.type) {
      case 'colour':
        return state.selected === 'graphic'
          ? { ...state, graphic: action.index }
          : { ...state, page: action.index };
      case 'font':
        return { ...state, font: action.id };
      case 'layout':
        return {
          ...state,
          layout: action.id,
          layoutChanged: state.layoutChanged || action.id !== state.layout,
        };
      case 'select':
        return { ...state, selected: action.layer };
      case 'write':
        return { ...state, headline: action.text };
    }
  },
  isComplete: ({ page, font, layoutChanged }) =>
    page !== null && font !== null && layoutChanged,
  instruction: ({ page, font, layoutChanged, selected }) => {
    if (page !== null && font !== null && layoutChanged) {
      return 'Keep designing. It’s your poster.';
    }
    if (selected === 'graphic' && page === null) {
      return 'Colours now change the graphic. Select it again to let go.';
    }
    if (page === null) return 'Pick a background colour.';
    if (font === null) return 'Now choose a headline style.';
    return 'Try the other layout.';
  },
  script: [
    ...click<Action>(1900, 'colour-0', { type: 'colour', index: 0 }),
    ...click<Action>(3500, 'font-bold', { type: 'font', id: 'bold' }),
    ...click<Action>(5200, 'layout-centre', { type: 'layout', id: 'centre' }),
    ...click<Action>(6900, 'graphic', { type: 'select', layer: 'graphic' }),
    ...click<Action>(8300, 'colour-3', { type: 'colour', index: 3 }),
    { at: 9300, run: { type: 'select', layer: null } },
  ],
  duration: 12000,
  View: ({ state, act }) => {
    const page = state.page === null ? blank : pages[state.page]!;
    const font = fonts.find(({ id }) => id === state.font) ?? plain;
    const graphicSelected = state.selected === 'graphic';
    const swatches = graphicSelected ? graphicFills : pages;
    const current = graphicSelected ? state.graphic : state.page;

    return (
      <div className="flex h-full flex-col bg-white @md:flex-row">
        <div className="grid min-h-0 flex-1 place-items-center overflow-hidden bg-[radial-gradient(var(--tool-line)_1px,transparent_1px)] [background-size:14px_14px] bg-(--tool-soft) p-3 @md:p-4">
          <div
            style={{ backgroundColor: page.fill, color: page.ink }}
            className="relative aspect-4/5 h-full max-h-[21.5rem] shadow-[0_12px_28px_-14px_rgb(20_33_61/45%)] transition-[background-color,color] duration-350 [container-type:size]"
          >
            <button
              type="button"
              data-demo="graphic"
              aria-label="Poster graphic"
              aria-pressed={graphicSelected}
              onClick={() =>
                act({
                  type: 'select',
                  layer: graphicSelected ? null : 'graphic',
                })
              }
              style={{ transform: positions[state.layout].graphic }}
              className="absolute top-0 left-0 size-[62cqw] outline-offset-0 transition-transform duration-500 ease-out"
            >
              <PosterGraphic fill={graphicFills[state.graphic]!.fill} />
              <Handles visible={graphicSelected} />
            </button>

            <div
              style={{ transform: positions[state.layout].text }}
              className="pointer-events-none absolute top-0 left-0 w-[86cqw] transition-transform delay-40 duration-500 ease-out"
            >
              <textarea
                aria-label="Poster headline"
                rows={2}
                maxLength={22}
                spellCheck={false}
                value={state.headline}
                onFocus={() =>
                  state.selected === 'graphic' &&
                  act({ type: 'select', layer: 'headline' })
                }
                onChange={(event) =>
                  act({ type: 'write', text: event.target.value })
                }
                style={{
                  ...font.style,
                  fontSize: `${font.size}cqw`,
                  height: '31cqw',
                }}
                className="pointer-events-auto block w-full resize-none overflow-hidden bg-transparent tracking-[-0.02em] outline-offset-2 outline-(--tool)"
              />
              <p className="mt-[2cqw] text-[8.6cqw] font-normal">
                Learn. Create. Build.
              </p>
            </div>
          </div>
        </div>

        <div className="grid shrink-0 content-center gap-x-4 gap-y-1 border-(--tool-line) px-3 py-2 @max-md:border-t @md:w-[11.75rem] @md:gap-y-3.5 @md:border-l @md:px-4">
          <Tools label={graphicSelected ? 'Graphic colour' : 'Background'}>
            {swatches.map(({ name, fill }, index) => (
              <button
                key={index}
                type="button"
                data-demo={`colour-${index}`}
                aria-label={name}
                aria-pressed={current === index}
                onClick={() => act({ type: 'colour', index })}
                className="group pressable grid size-11 place-items-center"
              >
                <span
                  style={{ backgroundColor: fill }}
                  className="size-8 rounded-full shadow-[inset_0_0_0_1px_rgb(20_33_61/22%)] transition-[background-color,box-shadow] duration-200 group-aria-pressed:shadow-[0_0_0_2px_#fff,0_0_0_4.5px_var(--tool)]"
                />
              </button>
            ))}
          </Tools>
          <div className="flex justify-between gap-2 @md:grid @md:gap-3.5">
            <Tools label="Headline">
              {fonts.map(({ id, name, style, sample }) => (
                <button
                  key={id}
                  type="button"
                  data-demo={`font-${id}`}
                  aria-label={name}
                  aria-pressed={state.font === id}
                  onClick={() => act({ type: 'font', id })}
                  style={{ ...style, fontSize: sample }}
                  className="pressable grid h-11 w-11 place-items-center rounded-md text-foreground hover:bg-(--tool-soft) aria-pressed:bg-(--tool-tint) aria-pressed:text-(--tool-text)"
                >
                  Aa
                </button>
              ))}
            </Tools>
            <Tools label="Layout">
              {layouts.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  data-demo={`layout-${id}`}
                  aria-label={name}
                  aria-pressed={state.layout === id}
                  onClick={() => act({ type: 'layout', id })}
                  className="pressable grid size-11 place-items-center rounded-md text-(--tool-text) hover:bg-(--tool-soft) aria-pressed:bg-(--tool-tint)"
                >
                  <svg aria-hidden viewBox="0 0 24 30" className="h-[1.875rem]">
                    <rect
                      x="1"
                      y="1"
                      width="22"
                      height="28"
                      rx="2.500"
                      fill="#fff"
                      stroke="currentColor"
                      strokeWidth="1.500"
                    />
                    <path
                      d={id === 'corner' ? 'M5 7h9M5 11h6' : 'M5 21h13M5 25h8'}
                      stroke="currentColor"
                      strokeWidth="2.200"
                    />
                    <circle
                      cx={id === 'corner' ? 16 : 12}
                      cy={id === 'corner' ? 21 : 11}
                      r="5"
                      fill="var(--tool)"
                    />
                  </svg>
                </button>
              ))}
            </Tools>
          </div>
        </div>
      </div>
    );
  },
});

function Tools({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden className="text-xs text-body @max-md:sr-only">
        {label}
      </p>
      <div className="-mx-1.5 flex @md:mt-0.5 @md:flex-wrap">{children}</div>
    </div>
  );
}

export function Handles({ visible }: { visible: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 border-2 border-(--tool) transition-[opacity,transform] duration-200 ease-out',
        !visible && 'scale-105 opacity-0',
      )}
    >
      {[
        '-top-1.5 -left-1.5',
        '-top-1.5 -right-1.5',
        '-bottom-1.5 -left-1.5',
        '-right-1.5 -bottom-1.5',
      ].map((corner) => (
        <span
          key={corner}
          className={cn(
            'absolute size-2.5 rounded-[2px] border-2 border-(--tool) bg-white',
            corner,
          )}
        />
      ))}
    </span>
  );
}

/** A paper mark, a pen and a spark: something being made. */
export function PosterGraphic({ fill }: { fill: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="size-full">
      <circle
        cx="46"
        cy="54"
        r="36"
        fill={fill}
        className="transition-[fill] duration-300"
      />
      <path d="M46 18a36 36 0 0 1 36 36H46Z" fill="#fff" opacity="0.55" />
      <path d="M10 54a36 36 0 0 0 36 36V54Z" fill="#14213d" opacity="0.16" />
      <g transform="rotate(42 58 52)">
        <path d="M50 14h16v58l-8 16-8-16Z" fill="#14213d" />
        <path d="M50 14h16v9H50Z" fill="#fff" />
        <path
          d="M54.500 81h7L58 88Z"
          fill={fill}
          className="transition-[fill] duration-300"
        />
      </g>
      <path
        d="M82 4q1.800 10 12 12-10.200 1.900-12 12-1.900-10.100-12-12 10.100-2 12-12Z"
        fill="#fff"
      />
      <path
        d="M18 8q1 5.600 6.600 6.600Q19 15.700 18 21.300 17 15.700 11.400 14.600 17 13.600 18 8Z"
        fill="#fff"
        opacity="0.85"
      />
    </svg>
  );
}
