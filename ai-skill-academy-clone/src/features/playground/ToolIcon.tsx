import type { ReactNode } from 'react';
import type { ToolId } from './tools';

/*
 * Our own small drawings of what each tool makes, not the companies' logos.
 * They stand in for a logo that has been withheld.
 */
const icons: Record<ToolId, ReactNode> = {
  'chatgpt-fundamentals': (
    <>
      <path
        d="M10 6h20a7 7 0 0 1 7 7v11a7 7 0 0 1-7 7H19l-8 6.500V31h-1a7 7 0 0 1-7-7V13a7 7 0 0 1 7-7Z"
        fill="#0d8a72"
      />
      <path
        d="M20 10q1.300 7.200 8.500 8.500Q21.300 19.800 20 27q-1.300-7.200-8.500-8.500Q18.700 17.200 20 10Z"
        fill="#fff"
      />
    </>
  ),
  'google-sheets': (
    <>
      <rect x="6" y="3" width="28" height="34" rx="5" fill="#188a45" />
      <rect x="11" y="13" width="18" height="17" rx="2" fill="#fff" />
      <path
        d="M11 18.700h18M11 24.300h18M19 13v17"
        stroke="#188a45"
        strokeWidth="2"
      />
      <path
        d="M12 8h9"
        stroke="#b9e7c9"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
    </>
  ),
  canva: (
    <>
      <rect x="4" y="4" width="32" height="32" rx="9" fill="#6b46e5" />
      <path
        d="M4 25 25 4h2a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9Z"
        fill="#12a9bd"
      />
      <circle cx="16" cy="17" r="6.500" fill="#fff" />
      <path d="M18 31 32 17l1.500 9.500L27 31Z" fill="#fff" opacity="0.75" />
    </>
  ),
  gmail: (
    <>
      <rect x="3" y="7" width="34" height="26" rx="5" fill="#f6d9d6" />
      <path
        d="M4.500 31.500 16 20h8l11.500 11.500A5 5 0 0 1 32 33H8a5 5 0 0 1-3.500-1.500Z"
        fill="#eab5b0"
      />
      <path
        d="M3 12a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5q0 1.500-1.200 2.400L22.500 23.600q-2.500 1.700-5 0L4.200 14.400Q3 13.500 3 12Z"
        fill="#d93a2f"
      />
    </>
  ),
  linkedin: (
    <>
      <rect x="4" y="4" width="32" height="32" rx="7" fill="#0a5cad" />
      <circle cx="14.500" cy="15" r="4.200" fill="#fff" />
      <path d="M7.500 29q0-8 7-8t7 8Z" fill="#fff" />
      <path
        d="M25 14h6M25 20h6M25 26h6"
        stroke="#fff"
        strokeWidth="2.600"
        strokeLinecap="round"
      />
    </>
  ),
  'google-forms': (
    <>
      <rect x="6" y="3" width="28" height="34" rx="5" fill="#6a3fc4" />
      <circle cx="13.500" cy="14" r="2.400" fill="#fff" />
      <circle cx="13.500" cy="21" r="2.400" fill="#fff" />
      <circle cx="13.500" cy="28" r="2.400" fill="#fff" />
      <path
        d="M19 14h9M19 21h9M19 28h6"
        stroke="#fff"
        strokeWidth="2.600"
        strokeLinecap="round"
      />
    </>
  ),
};

export const hasToolIcon = (id: string): id is ToolId => id in icons;

export function ToolIcon({
  id,
  className,
}: {
  id: ToolId;
  className?: string;
}) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={className}>
      {icons[id]}
    </svg>
  );
}
