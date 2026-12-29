/** Fictional listings from FIRST-SLICE.md. Neither one gives a tuition fee. */
export const listings = [
  { name: 'universityA', months: 12 },
  { name: 'universityB', months: 18 },
] as const;

export const answers = [
  { id: 'shorter', correct: false },
  { id: 'fees', correct: true },
] as const;

const START_DELAY = 500;
const LETTER_DELAY = 36;
const REPLY_DELAY = 600;
const EVIDENCE_DELAY = 800;
const SETTLE_DELAY = 500;

/** One delay before each letter, then before the reply, evidence and question. */
export function introDelays(letterCount: number) {
  return [
    START_DELAY,
    ...Array.from({ length: letterCount - 1 }, () => LETTER_DELAY),
    REPLY_DELAY,
    EVIDENCE_DELAY,
    SETTLE_DELAY,
  ];
}
