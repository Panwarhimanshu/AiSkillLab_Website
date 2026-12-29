import type { Course } from './courses';

/** `unconfirmed` until Finance approves prices and the server supplies them. */
export type Price =
  { kind: 'unconfirmed' } | { kind: 'free' } | { kind: 'paid'; amount: number };

export type CourseAction = 'interest' | 'continue' | 'enrol';

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Null while the price is unknown, so the page can leave it out. */
export function priceLabel(price: Price) {
  if (price.kind === 'free') return 'Free';
  if (price.kind === 'paid') return rupees.format(price.amount);
  return null;
}

/** What to offer. This only chooses a label; the server decides access. */
export function courseAction(course: Course, owned: boolean): CourseAction {
  if (course.status === 'upcoming') return 'interest';
  return owned ? 'continue' : 'enrol';
}

/** A bundle can be sold only when every course in it is ready and priced. */
export function bundleState(included: readonly Course[], price: Price) {
  const ready = included.filter(({ status }) => status === 'launch').length;
  return {
    ready,
    total: included.length,
    sellable:
      included.length > 0 &&
      ready === included.length &&
      price.kind !== 'unconfirmed',
  };
}

/** Local preview data. No price has been approved for any course or bundle. */
export const previewPrice: Price = { kind: 'unconfirmed' };
