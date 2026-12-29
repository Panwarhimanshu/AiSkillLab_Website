import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { CountTo } from '@/features/playground/Text';
import { cn } from '@/lib/utils';
import { defineLesson } from '../challenge-types';
import { append, evaluate, type Column } from './sheets-formula';

const EXPENSES = [
  { row: 2, label: 'Rent', amount: 8000 },
  { row: 3, label: 'Food', amount: 3500 },
  { row: 4, label: 'Transport', amount: 1500 },
] as const;
const BUDGET = 15000;
const TOTAL_ROW = 5;

type Range = { from: number; to: number };
type State = {
  range: Range | null;
  anchor: number;
  total: string;
  left: string;
};
type Action =
  | { type: 'select'; from: number; to: number }
  | { type: 'press'; row: number }
  | { type: 'write'; cell: 'total' | 'left'; text: string };

const rupees = (value: number) =>
  `${value < 0 ? '-' : ''}₹${Math.abs(value).toLocaleString('en-IN')}`;
const plain = (value: number) => value.toLocaleString('en-IN');

export function sheetColumn(total: string): Column {
  const column: Record<number, number | null> = {
    2: 8000,
    3: 3500,
    4: 1500,
    5: null,
    6: BUDGET,
  };
  return { ...column, 5: evaluate(total, column) };
}
export const totalOf = (state: State) => sheetColumn(state.total)[5] ?? null;
export const leftOf = (state: State) =>
  evaluate(state.left, sheetColumn(state.total));

const isAll = (range: Range | null) => range?.from === 2 && range.to === 4;
const typedNumber = (formula: string) => /^=?[\d,.\s]+$/.test(formula.trim());

/** Pressing cells one after another grows the selection, like dragging. */
function pressed({ range, anchor }: State, row: number) {
  const inside = range && row >= range.from && row <= range.to;
  if (!range || inside) return { range: { from: row, to: row }, anchor: row };
  return {
    range: { from: Math.min(range.from, row), to: Math.max(range.to, row) },
    anchor,
  };
}

const cell =
  'centre-text flex min-w-0 items-center border-r border-b border-(--tool-line) px-3';

export const sheetsLesson = defineLesson<State, Action>({
  goals: ['productivity', 'studies', 'job', 'business'],
  initial: { range: null, anchor: 2, total: '', left: '' },
  reduce: (state, action) => {
    switch (action.type) {
      case 'select':
        return {
          ...state,
          anchor: action.from,
          range: {
            from: Math.min(action.from, action.to),
            to: Math.max(action.from, action.to),
          },
        };
      case 'press':
        return { ...state, ...pressed(state, action.row) };
      case 'write':
        return { ...state, [action.cell]: action.text.slice(0, 24) };
    }
  },
  challenges: [
    {
      title: 'Select the right cells.',
      task: 'Select the three expense amounts. Drag over them, or press them one after another.',
      brief: 'Select the three expense amounts.',
      hint: 'The amounts are in column B, from row 2 to row 4. Row 1 is only a heading.',
      check: ({ range }) => {
        if (!range) return 'Nothing is selected yet. Start with the rent.';
        if (isAll(range)) return true;
        if (range.from === 1)
          return 'B1 is a heading. Select only the cells that contain expenses.';
        if (range.to === TOTAL_ROW)
          return 'B5 is for the total. Select only the cells that contain expenses.';
        return 'Select all three: rent, food and transport.';
      },
      praise: 'Exactly right!',
      lesson: 'B2:B4 is a range. It means every cell from B2 down to B4.',
      skill: 'Selected a range of cells',
    },
    {
      title: 'Calculate your total.',
      task: 'Your three amounts are selected. Press the function that adds them together.',
      brief: 'Put the total in B5 with one formula.',
      hint: 'SUM adds numbers together. You can also type =SUM(B2:B4) in the formula bar.',
      check: (state) => {
        const total = totalOf(state);
        if (!state.total.trim()) return 'B5 is still empty. Try a function.';
        if (typedNumber(state.total))
          return 'That’s only a number. A formula keeps up when an expense changes.';
        if (total === 13000) return true;
        if (/average/i.test(state.total))
          return 'AVERAGE finds the middle amount. You need everything added together.';
        if (/count/i.test(state.total))
          return 'COUNT tells you how many amounts there are. You need them added together.';
        if (total === null)
          return 'The sheet can’t read that formula yet. Try =SUM(B2:B4).';
        return 'That leaves something out. Add everything from B2 to B4.';
      },
      praise: 'Exactly right!',
      lesson:
        'SUM adds all the selected values together. The total is ₹13,000.',
      skill: 'Calculated a total with SUM',
    },
    {
      title: 'Stay within your budget.',
      task: 'You can spend ₹15,000 this month. In B7, take the total away from the budget. Press the cells and the minus sign.',
      brief: 'Work out what’s left in B7.',
      hint: 'Start with the budget in B6, then minus, then the total in B5.',
      check: (state) => {
        const left = leftOf(state);
        if (!state.left.trim() || state.left.trim() === '=')
          return 'B7 is still empty. Start by pressing the budget.';
        if (typedNumber(state.left))
          return 'That’s only a number. Use the cells, so it changes with your spending.';
        if (left === 2000) return true;
        if (left === -2000)
          return 'That’s the other way round. Start with the budget, then take away the total.';
        if (left === null)
          return 'The formula isn’t finished. It needs a cell, a minus sign and another cell.';
        return 'That isn’t what’s left. Take the total away from the budget.';
      },
      praise: 'You’re within budget!',
      lesson:
        '₹15,000 minus ₹13,000 leaves ₹2,000. If an expense changes, both results follow.',
      skill: 'Compared spending with a budget',
    },
  ],
  View: ({ state, act, stage, goal, guided, result }) => {
    const { range } = state;
    const total = totalOf(state);
    const left = leftOf(state);
    const target = stage === 2 ? 'left' : 'total';
    const formula = state[target];
    /** The cell a drag began in, and whether it has moved yet. */
    const drag = useRef<{ row: number; moved: boolean } | null>(null);
    const write = (text: string) => act({ type: 'write', cell: target, text });
    const picksCells = stage === 2;

    const amount = (row: number, label: string, content: ReactNode) => {
      const selected =
        stage < 2 && range !== null && row >= range.from && row <= range.to;
      const used =
        stage === 2 && new RegExp(`B${row}\\b`, 'i').test(state.left);
      const usable =
        stage === 2 ? row === 5 || row === 6 : row !== TOTAL_ROW || stage === 0;
      const onKeyDown = (event: KeyboardEvent) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const cells = [
          ...event.currentTarget
            .closest('[data-sheet]')!
            .querySelectorAll<HTMLElement>('[data-row]:not(:disabled)'),
        ];
        const next =
          cells[cells.indexOf(event.currentTarget as HTMLElement) + step];
        if (!next) return;
        next.focus();
        if (event.shiftKey && !picksCells) {
          const { from, to } = range ?? { from: row, to: row };
          const other = state.anchor === from ? to : from;
          const begin = range ? state.anchor : row;
          act({
            type: 'select',
            from: begin,
            to: (range ? other : row) + step,
          });
        }
      };
      return (
        <button
          type="button"
          data-row={row}
          disabled={!usable}
          aria-label={`B${row}, ${label}`}
          aria-pressed={selected || used}
          onKeyDown={onKeyDown}
          onPointerDown={() => (drag.current = { row, moved: false })}
          onPointerEnter={(event) => {
            const start = drag.current;
            if (event.buttons !== 1 || !start || picksCells) return;
            start.moved = true;
            act({ type: 'select', from: start.row, to: row });
          }}
          onClick={() => {
            // The end of a drag back to where it began is not a press.
            if (drag.current?.moved) return;
            if (picksCells) write(append(formula, `B${row}`));
            else act({ type: 'press', row });
          }}
          className={cn(
            cell,
            'justify-end text-right tabular-nums transition-colors duration-200 -outline-offset-2 select-none enabled:cursor-cell',
            (selected || used) && 'bg-(--tool-tint)',
            guided &&
              !result &&
              (stage === 0
                ? row > 1 && row < 5 && !selected
                : stage === 2 && usable && !used) &&
              'ob-guide-cell',
          )}
        >
          {content}
        </button>
      );
    };

    const line = (
      row: number,
      label: string,
      value: ReactNode,
      bold = false,
    ) => (
      <div className="contents" key={row}>
        <span
          aria-hidden
          className="grid place-items-center border-r border-b border-(--tool-line) bg-(--tool-soft) text-xs text-muted-foreground"
        >
          {row}
        </span>
        <span className={cn(cell, bold && 'font-bold')}>{label}</span>
        {value}
      </div>
    );
    const outcome = (value: number | null, formulaOf: string) =>
      value === null ? (
        <span className="text-muted-foreground">
          {formulaOf.trim() ? '…' : '?'}
        </span>
      ) : (
        <span
          key={formulaOf}
          className="pg-result text-lg font-bold text-(--tool-text)"
        >
          <CountTo value={value} format={rupees} />
        </span>
      );

    return (
      <div
        data-sheet
        className="bg-white text-foreground"
        onPointerUp={() =>
          // Kept until the click that follows has been handled.
          setTimeout(() => (drag.current = null))
        }
      >
        <div className="flex items-center justify-between gap-3 bg-(--tool-strong) px-4 py-1.5 text-white">
          <p className="centre-text text-title text-base">
            {goal === 'business'
              ? 'Shop budget'
              : goal === 'studies'
                ? 'Student budget'
                : 'Monthly budget'}
          </p>
          <p className="centre-text text-xs">Sample data</p>
        </div>

        {stage > 0 && (
          <div className="border-b border-(--tool-line) bg-(--tool-soft) p-2.5">
            <label className="flex items-center gap-2.5">
              <span className="centre-text text-sm font-bold text-(--tool-text)">
                {stage === 2 ? 'B7' : 'B5'}
              </span>
              <span className="sr-only">Formula</span>
              <input
                value={formula}
                onChange={(event) => write(event.target.value)}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                enterKeyHint="done"
                className="h-11 min-w-0 flex-1 rounded-md border border-(--tool-line) bg-white px-3 font-mono text-[1rem] outline-offset-0"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {(stage === 1
                ? ['SUM', 'AVERAGE', 'COUNT'].map((name) => ({
                    label: name,
                    say: name,
                    guide: name === 'SUM' && !state.total,
                    text: `=${name}(B${range?.from ?? 2}:B${range?.to ?? 4})`,
                  }))
                : [
                    {
                      label: '−',
                      say: 'Minus',
                      guide: /B6$/i.test(formula),
                      text: append(formula, '-'),
                    },
                    {
                      label: '+',
                      say: 'Plus',
                      guide: false,
                      text: append(formula, '+'),
                    },
                    {
                      label: 'Clear',
                      say: 'Clear the formula',
                      guide: false,
                      text: '',
                    },
                  ]
              ).map(({ label, say, guide, text }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={say}
                  onClick={() => write(text)}
                  className={cn(
                    'pressable centre-text h-11 min-w-12 rounded-md border-[1.5px] border-(--tool) bg-white px-4 text-ui font-bold text-(--tool-text) hover:bg-(--tool-tint)',
                    guided && guide && !result && 'ob-guide',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid auto-rows-[2.75rem] grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)] grid-rows-[1.625rem] text-ui md:grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)] md:text-base">
          {['', 'A', 'B'].map((letter) => (
            <span
              key={letter}
              aria-hidden
              className="grid place-items-center border-r border-b border-(--tool-line) bg-(--tool-soft) text-xs text-muted-foreground"
            >
              {letter}
            </span>
          ))}
          {line(
            1,
            'Expense',
            amount(
              1,
              'heading, Amount',
              <span className="font-bold">Amount</span>,
            ),
            true,
          )}
          {EXPENSES.map(({ row, label, amount: value }) =>
            line(
              row,
              label,
              amount(row, `${label}, ${plain(value)} rupees`, rupees(value)),
            ),
          )}
          {line(
            5,
            'Total',
            amount(
              5,
              total === null ? 'Total, empty' : `Total, ${plain(total)} rupees`,
              outcome(total, state.total),
            ),
            true,
          )}
          {stage === 2 && (
            <>
              {line(
                6,
                'Budget',
                amount(6, `Budget, ${plain(BUDGET)} rupees`, rupees(BUDGET)),
              )}
              {line(
                7,
                'Left to spend',
                <span
                  className={cn(
                    cell,
                    'justify-end bg-(--tool-soft) outline-2 -outline-offset-2 outline-(--tool-strong)',
                  )}
                >
                  {outcome(left, state.left)}
                </span>,
                true,
              )}
            </>
          )}
        </div>

        {stage === 2 && (
          <div data-outcome className="ob-outcome p-3">
            <div
              aria-hidden
              className="flex h-9 overflow-hidden rounded-md bg-(--tool-soft) text-xs"
            >
              <span
                style={{ width: `${((total ?? 0) / BUDGET) * 100}%` }}
                className="centre-text grid place-items-center bg-(--tool-strong) text-white"
              >
                Spent {total === null ? '' : rupees(total)}
              </span>
              <span className="centre-text grid min-w-fit flex-1 place-items-center px-2 font-bold text-(--tool-text)">
                {left === 2000 ? rupees(left) : '?'}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  },
});
