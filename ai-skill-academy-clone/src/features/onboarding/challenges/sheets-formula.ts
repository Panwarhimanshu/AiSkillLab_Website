/** Values by row number in column B. Null is an empty cell. */
export type Column = Readonly<Record<number, number | null>>;

/**
 * Works out the small formulas these exercises use: SUM, AVERAGE and COUNT of
 * a range in column B, and adding or subtracting cells and numbers. Null when
 * the formula is unfinished or uses an empty cell.
 */
export function evaluate(formula: string, column: Column): number | null {
  const text = formula.toUpperCase().replace(/[\s,]/g, '');

  const call = /^=(SUM|AVERAGE|COUNT)\(B(\d):B(\d)\)$/.exec(text);
  if (call) {
    const [from, to] = [Number(call[2]), Number(call[3])].sort((a, b) => a - b);
    const values: number[] = [];
    for (let row = from!; row <= to!; row++) {
      const value = column[row];
      if (value === null) return null;
      if (value !== undefined) values.push(value);
    }
    if (!values.length) return null;
    const sum = values.reduce((total, value) => total + value, 0);
    if (call[1] === 'COUNT') return values.length;
    return call[1] === 'AVERAGE' ? Math.round(sum / values.length) : sum;
  }

  if (!/^=[+-]?(B\d|\d+)([+-](B\d|\d+))*$/.test(text)) return null;
  let result = 0;
  for (const [, sign, term] of text.matchAll(/([+-]?)(B\d|\d+)/g)) {
    const value = term!.startsWith('B')
      ? column[Number(term!.slice(1))]
      : Number(term);
    if (value === null || value === undefined) return null;
    result += sign === '-' ? -value : value;
  }
  return result;
}

/** Adds a cell or sign the way a spreadsheet does when you click. */
export function append(formula: string, piece: string) {
  const text = formula.trim() || '=';
  const isSign = piece === '+' || piece === '-';
  if (isSign) {
    if (text === '=') return text;
    return text.replace(/[+-]$/, '') + piece;
  }
  // A second cell in a row replaces the first.
  return text.replace(/(B\d|\d+)$/i, '') + piece;
}
