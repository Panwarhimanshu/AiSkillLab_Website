import type { ReactNode } from 'react';
import type { FeaturedId } from '@/features/catalogue/courses';

export type LessonOption = {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
  /** Shown in place of the label. The label still names it. */
  picture?: ReactNode;
};

export type Lesson = {
  question: string;
  options: readonly LessonOption[];
  /** Working material above the question. Updates with the chosen answer. */
  material?: (picked: string | null) => ReactNode;
};

const totals: Record<string, string> = {
  sum: '₹800',
  first: '₹500',
  minus: '₹200',
};
const formulas: Record<string, string> = {
  sum: '=SUM(B2:B3)',
  first: '=B2',
  minus: '=B2-B3',
};

function BudgetTable({ picked }: { picked: string | null }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white">
      <p className="centre-text flex h-10 items-center gap-3 border-b border-border px-4 text-sm">
        <span className="text-muted-foreground italic">fx</span>
        <span className="font-bold text-foreground">
          {picked ? formulas[picked] : ''}
        </span>
      </p>
      <table className="w-full text-ui tabular-nums">
        <tbody className="[&_td]:px-4 [&_td]:text-right [&_th]:px-4 [&_th]:text-left [&_th]:font-normal [&_tr]:h-10 [&_tr+tr]:border-t [&_tr+tr]:border-border">
          <tr>
            <th scope="row">Groceries</th>
            <td>₹500</td>
          </tr>
          <tr>
            <th scope="row">Bus pass</th>
            <td>₹300</td>
          </tr>
          <tr className="font-bold text-foreground">
            <th scope="row" className="font-bold!">
              Total
            </th>
            <td className={picked ? 'bg-accent' : undefined}>
              {picked ? totals[picked] : '?'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function Poster({ clear }: { clear: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 120 150" className="w-full rounded-md">
      <rect width="120" height="150" fill={clear ? '#1f53d6' : '#dbe7ff'} />
      {clear ? (
        <g fill="#fff" className="font-heading" fontWeight="700">
          <text x="12" y="44" fontSize="36">
            Career
          </text>
          <text x="12" y="67" fontSize="36">
            fair
          </text>
          <text x="12" y="112" fontSize="18">
            Friday, 4 pm
          </text>
          <text x="12" y="128" fontSize="18">
            Main hall
          </text>
        </g>
      ) : (
        <g fill="#b4c9ef" fontWeight="400">
          <text x="60" y="30" fontSize="15" textAnchor="middle">
            Career fair
          </text>
          <text x="60" y="46" fontSize="10" textAnchor="middle">
            Friday, 4 pm, main hall
          </text>
          <circle cx="60" cy="96" r="34" fill="#c4d6f7" />
          <circle cx="78" cy="82" r="20" fill="#cfdefa" />
        </g>
      )}
    </svg>
  );
}

/** Short tasks taken from each course's first activity in the PRD. */
export const lessons: Record<FeaturedId, Lesson> = {
  'google-sheets': {
    question: 'Which formula adds both expenses?',
    material: (picked) => <BudgetTable picked={picked} />,
    options: [
      {
        id: 'first',
        label: '=B2',
        correct: false,
        feedback:
          'That only repeats the first expense. How would you include B3?',
      },
      {
        id: 'sum',
        label: '=SUM(B2:B3)',
        correct: true,
        feedback:
          'Correct. SUM adds every cell from B2 to B3, so the total updates when an expense changes.',
      },
      {
        id: 'minus',
        label: '=B2-B3',
        correct: false,
        feedback: 'That finds the difference between them. You need the total.',
      },
    ],
  },
  'chatgpt-fundamentals': {
    question: 'Which sentence did the AI make up?',
    material: () => (
      <div className="rounded-lg border border-border bg-white p-4 text-ui">
        <p className="text-sm text-muted-foreground">Course listing</p>
        <p className="mt-1 font-normal text-foreground">
          Data Skills. 12 weeks. Taught online. Starts in June.
        </p>
      </div>
    ),
    options: [
      {
        id: 'online',
        label: '“The course is taught online.”',
        correct: false,
        feedback:
          'The listing says this. Look for something it never mentions.',
      },
      {
        id: 'cheap',
        label: '“It is the most affordable option.”',
        correct: true,
        feedback:
          'Correct. The listing gives no price, so nothing supports that claim.',
      },
      {
        id: 'june',
        label: '“It starts in June.”',
        correct: false,
        feedback: 'The listing gives this start date. Try another sentence.',
      },
    ],
  },
  gmail: {
    question: 'You need two more days for an assignment. Which subject works?',
    options: [
      {
        id: 'urgent',
        label: 'URGENT!!! Please read',
        correct: false,
        feedback: 'It sounds alarming but doesn’t say what you need.',
      },
      {
        id: 'clear',
        label: 'Request: two-day extension for history essay',
        correct: true,
        feedback:
          'Correct. Your teacher knows what you want before opening the email.',
      },
      {
        id: 'hello',
        label: 'Hello',
        correct: false,
        feedback: 'Friendly, but it could be about anything.',
      },
    ],
  },
  'google-forms': {
    question:
      'Everyone must pick exactly one workshop. Which question type fits?',
    options: [
      {
        id: 'checkbox',
        label: 'Checkboxes',
        correct: false,
        feedback: 'Checkboxes let people pick several workshops.',
      },
      {
        id: 'paragraph',
        label: 'Paragraph',
        correct: false,
        feedback: 'People would type anything, which is hard to count.',
      },
      {
        id: 'choice',
        label: 'Multiple choice',
        correct: true,
        feedback: 'Correct. Multiple choice allows one answer per person.',
      },
    ],
  },
  canva: {
    question: 'Which poster can you read from across a room?',
    options: [
      {
        id: 'pale',
        label: 'Poster with small, pale text on a pale background',
        correct: false,
        feedback: 'The words fade into the background. Try the other one.',
        picture: <Poster clear={false} />,
      },
      {
        id: 'bold',
        label: 'Poster with large white text on dark blue',
        correct: true,
        feedback:
          'Correct. Large type and strong contrast make the event easy to spot.',
        picture: <Poster clear />,
      },
    ],
  },
  linkedin: {
    question: 'Which headline tells a recruiter the most?',
    options: [
      {
        id: 'passion',
        label: 'Hard-working and passionate person',
        correct: false,
        feedback: 'Anyone could write this. It names no role and no skill.',
      },
      {
        id: 'role',
        label: 'Junior analyst who builds budgets in Google Sheets',
        correct: true,
        feedback: 'Correct. It names a role and a skill you can show.',
      },
      {
        id: 'looking',
        label: 'Looking for opportunities',
        correct: false,
        feedback: 'A recruiter still can’t tell what you do.',
      },
    ],
  },
};
