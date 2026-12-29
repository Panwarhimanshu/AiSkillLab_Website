import { Sigma } from 'lucide-react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { click, defineActivity } from '../activity';
import { CountTo } from '../Text';

const labels = ['Rent', 'Food', 'Transport'] as const;
/** The first expense is in row 2, under the headings. */
const FIRST_ROW = 2;
const LAST = labels.length - 1;

type Range = { from: number; to: number };
type State = {
  values: readonly number[];
  range: Range | null;
  /** Where the selection began, so a drag can go either way. */
  anchor: number;
  /** The cells the formula adds, once there is a formula. */
  formula: Range | null;
};
type Action =
  | { type: 'select'; from: number; to: number }
  | { type: 'extend'; to: number }
  | { type: 'edit'; row: number; value: number }
  | { type: 'sum' };

const rupees = (value: number) => `₹${value.toLocaleString('en-IN')}`;
const ordered = ({ from, to }: Range) => ({
  from: Math.min(from, to),
  to: Math.max(from, to),
});
const isAll = (range: Range | null) =>
  range !== null && range.from === 0 && range.to === LAST;

export const formulaText = ({ from, to }: Range) =>
  `=SUM(B${from + FIRST_ROW}:B${to + FIRST_ROW})`;
export const total = (values: readonly number[], { from, to }: Range) =>
  values.slice(from, to + 1).reduce((sum, value) => sum + value, 0);

const cell =
  'centre-text flex items-center border-r border-b border-(--tool-line) px-2.5';

export const sheetsActivity = defineActivity<State, Action>({
  initial: {
    values: [8000, 3500, 1500],
    range: null,
    anchor: 0,
    formula: null,
  },
  reduce: (state, action) => {
    switch (action.type) {
      case 'select':
        return { ...state, range: ordered(action), anchor: action.from };
      case 'extend':
        return {
          ...state,
          range: ordered({ from: state.anchor, to: action.to }),
        };
      case 'edit':
        return {
          ...state,
          values: state.values.map((value, row) =>
            row === action.row ? action.value : value,
          ),
        };
      case 'sum': {
        // With one cell or nothing selected, SUM picks the whole list.
        const { range } = state;
        const picked =
          range && range.from !== range.to ? range : { from: 0, to: LAST };
        return { ...state, range: picked, formula: picked };
      }
    }
  },
  isComplete: ({ formula }) => isAll(formula),
  instruction: ({ range, formula }) => {
    if (isAll(formula)) return 'Change an amount and the total follows.';
    if (formula) return 'That misses an expense. Select B2 to B4.';
    return range && range.from !== range.to
      ? 'Now press SUM.'
      : 'Calculate your monthly expenses.';
  },
  script: [
    { at: 900, moveTo: 'b2' },
    { at: 1900, press: 'b2', run: { type: 'select', from: 0, to: 0 } },
    { at: 2100, moveTo: 'b4' },
    { at: 2500, run: { type: 'select', from: 0, to: 1 } },
    { at: 2900, run: { type: 'select', from: 0, to: 2 } },
    ...click<Action>(4900, 'sum', { type: 'sum' }),
  ],
  duration: 10500,
  View: ({ state, act }) => {
    const { values, range, formula } = state;

    const extend = (event: KeyboardEvent, row: number) => {
      const step =
        event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      if (event.shiftKey) {
        const { from, to } = range ?? { from: row, to: row };
        act({
          type: 'select',
          from: Math.max(step < 0 ? from - 1 : from, 0),
          to: Math.min(step > 0 ? to + 1 : to, LAST),
        });
      } else {
        const next = Math.min(Math.max(row + step, 0), LAST);
        const inputs = event.currentTarget
          .closest('[data-sheet]')
          ?.querySelectorAll('input');
        inputs?.[next]?.focus();
      }
    };

    return (
      <div data-sheet className="flex h-full flex-col bg-white text-foreground">
        <div className="flex items-center gap-2.5 border-b border-(--tool-line) bg-(--tool-soft) py-1.5 pr-1.5 pl-3 @md:gap-3 @md:pl-4">
          <span className="text-sm font-bold text-(--tool-text)">B5</span>
          <span
            aria-hidden
            className="font-serif text-code text-muted-foreground italic"
          >
            fx
          </span>
          <span className="flex h-9 min-w-0 flex-1 items-center rounded-sm bg-white px-3 font-mono text-code">
            <span className="sr-only">Formula: </span>
            {formula && (
              <span key={formulaText(formula)} className="pg-formula">
                {formulaText(formula)}
              </span>
            )}
          </span>
          <button
            type="button"
            data-demo="sum"
            onClick={() => act({ type: 'sum' })}
            className="centre-text pressable flex h-11 items-center gap-1.5 rounded-md bg-(--tool-strong) px-4 text-ui font-bold text-white hover:bg-(--tool-text)"
          >
            <Sigma aria-hidden className="size-4" strokeWidth={2.75} />
            SUM
          </button>
        </div>

        <div className="relative grid min-h-0 flex-1 auto-rows-[2.875rem] grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)] grid-rows-[1.625rem] overflow-hidden text-ui @md:grid-cols-[2.75rem_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.7fr)] @md:text-base">
          {['', 'A', 'B', 'C'].map((letter) => (
            <span
              key={letter}
              aria-hidden
              className={cn(
                'grid place-items-center border-r border-b border-(--tool-line) bg-(--tool-soft) text-xs font-normal text-muted-foreground transition-colors duration-200',
                letter === 'B' &&
                  range &&
                  'bg-(--tool-tint) text-(--tool-text)',
                letter === 'C' && '@max-md:hidden',
              )}
            >
              {letter}
            </span>
          ))}

          <Row number={1}>
            <span className={cn(cell, 'font-bold')}>Expense</span>
            <span className={cn(cell, 'justify-end font-bold')}>Amount</span>
          </Row>

          {labels.map((label, row) => {
            const selected = range && row >= range.from && row <= range.to;
            return (
              <Row key={label} number={row + FIRST_ROW} active={!!selected}>
                <span className={cell}>{label}</span>
                <label
                  data-demo={`b${row + FIRST_ROW}`}
                  onPointerDown={() =>
                    act({ type: 'select', from: row, to: row })
                  }
                  onPointerEnter={(event) => {
                    if (event.buttons === 1) {
                      act({ type: 'extend', to: row });
                    }
                  }}
                  className={cn(
                    cell,
                    'cursor-cell justify-end tabular-nums transition-colors duration-200',
                    selected && 'bg-(--tool-tint)',
                  )}
                >
                  <span aria-hidden>₹</span>
                  <input
                    aria-label={`${label} amount in rupees`}
                    inputMode="numeric"
                    autoComplete="off"
                    value={values[row]?.toLocaleString('en-IN')}
                    // Grows with its number, so the ₹ stays beside it.
                    size={Math.max(
                      (values[row] ?? 0).toLocaleString('en-IN').length,
                      1,
                    )}
                    onChange={(event) =>
                      act({
                        type: 'edit',
                        row,
                        value: Number(
                          event.target.value.replace(/\D/g, '').slice(0, 6),
                        ),
                      })
                    }
                    onKeyDown={(event) => extend(event, row)}
                    className="h-full min-w-0 [field-sizing:content] cursor-cell bg-transparent text-right outline-none"
                  />
                </label>
              </Row>
            );
          })}

          <Row number={5}>
            <span className={cn(cell, 'font-bold')}>Total</span>
            <span
              className={cn(
                cell,
                'justify-end font-bold tabular-nums transition-colors duration-300',
                formula
                  ? 'bg-(--tool-tint) text-(--tool-text)'
                  : 'text-muted-foreground',
              )}
            >
              {formula ? (
                <span className="pg-result text-lg @md:text-xl">
                  <CountTo value={total(values, formula)} format={rupees} />
                </span>
              ) : (
                '?'
              )}
            </span>
          </Row>
          {[6, 7, 8].map((number) => (
            <Row key={number} number={number}>
              <span className={cell} />
              <span className={cell} />
            </Row>
          ))}

          {/* One outline that grows over the selected cells. */}
          <span
            aria-hidden
            style={{
              top: `${1.625 + 2.875 * ((range?.from ?? 0) + 1)}rem`,
              height: `${2.875 * (range ? range.to - range.from + 1 : 1)}rem`,
            }}
            className={cn(
              'pointer-events-none absolute inset-x-0 [grid-area:1/3/auto/4] inset-x-0 border-2 border-(--tool-strong) transition-[height,opacity,top] duration-250 ease-out',
              !range && 'opacity-0',
            )}
          >
            <span className="absolute -right-[5px] -bottom-[5px] size-2 border border-white bg-(--tool-strong)" />
          </span>
        </div>
      </div>
    );
  },
});

function Row({
  number,
  active = false,
  children,
}: {
  number: number;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          'col-start-1 grid place-items-center border-r border-b border-(--tool-line) bg-(--tool-soft) text-xs font-normal text-muted-foreground transition-colors duration-200',
          active && 'bg-(--tool-tint) text-(--tool-text)',
        )}
      >
        {number}
      </span>
      {children}
      <span aria-hidden className={cn(cell, '@max-md:hidden')} />
    </>
  );
}
