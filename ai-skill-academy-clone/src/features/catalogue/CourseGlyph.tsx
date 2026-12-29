import type { ReactNode } from 'react';
import type { CourseId } from './courses';

/** Drawn on a 32 unit grid. `soft` areas are the lighter second tone. */
const soft = { opacity: 0.42 };
const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Neutral symbols for what each course is about, not the tools' logos. */
const glyphs: Record<CourseId, ReactNode> = {
  gmail: (
    <>
      <rect x="3" y="7" width="26" height="19" rx="5" style={soft} />
      <path d="M5 11.500 14 18q2 1.400 4 0l9-6.500" {...line} />
    </>
  ),
  'google-workspace': (
    <>
      <path
        d="M3 9a4 4 0 0 1 4-4h5l3 4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"
        style={soft}
      />
      <circle cx="12" cy="18" r="3" />
      <circle cx="20" cy="18" r="3" />
    </>
  ),
  'google-forms': (
    <>
      <rect x="5" y="3" width="22" height="26" rx="5" style={soft} />
      <circle cx="11" cy="11" r="2.400" />
      <circle cx="11" cy="20" r="2.400" />
      <path d="M17 11h5M17 20h5" {...line} />
    </>
  ),
  'google-sheets': (
    <>
      <rect x="4" y="4" width="24" height="24" rx="5" style={soft} />
      <path d="M10 22v-5M16 22V10M22 22v-8" {...line} />
    </>
  ),
  'zoom-google-meet': (
    <>
      <rect x="2" y="8" width="19" height="16" rx="5" style={soft} />
      <path d="M23 14.500 28 11q2-1.200 2 1v8q0 2.200-2 1l-5-3.500Z" />
      <circle cx="11.500" cy="16" r="3" />
    </>
  ),
  canva: (
    <>
      <path d="M5 21 19 7l6 6-14 14-7 1Z" style={soft} />
      <path d="M19 7l2-2q2-2 4 0l2 2q2 2 0 4l-2 2Z" />
      <circle cx="7" cy="8" r="3" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3" y="5" width="26" height="22" rx="5" style={soft} />
      <circle cx="11" cy="13" r="3" />
      <path d="M6 22q0-5 5-5t5 5Z" />
      <path d="M20 13h4M20 19h4" {...line} />
    </>
  ),
  'whatsapp-business': (
    <>
      <path
        d="M16 3a13 13 0 1 1-6.500 24.200L4 29l1.700-5.300A13 13 0 0 1 16 3Z"
        style={soft}
      />
      <path d="M11 14h10M11 19h6" {...line} />
    </>
  ),
  'google-business-profile': (
    <>
      <path d="M6 14v11a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V14Z" style={soft} />
      <path d="M6 4h20l3 8a4.300 4.300 0 0 1-8.600 0 4.300 4.300 0 0 1-8.700 0A4.300 4.300 0 0 1 3 12Z" />
      <rect x="13" y="20" width="6" height="8" rx="1.500" />
    </>
  ),
  'crm-fundamentals': (
    <>
      <path d="M3 5h26l-9 11v8l-8 4V16Z" style={soft} />
      <circle cx="16" cy="9" r="3.500" />
    </>
  ),
  'erp-fundamentals': (
    <>
      <path d="M16 3 28 9.500v13L16 29 4 22.500v-13Z" style={soft} />
      <path d="M4.500 10 16 16l11.500-6M16 16v12" {...line} />
    </>
  ),
  'lms-fundamentals': (
    <>
      <path d="M4 6q7-2 12 2v20q-5-4-12-2Z" />
      <path d="M28 6q-7-2-12 2v20q5-4 12-2Z" style={soft} />
    </>
  ),
  'chatgpt-fundamentals': (
    <>
      <path
        d="M8 4h16a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H14l-6 5v-5a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5Z"
        style={soft}
      />
      <path d="M10.500 14.500 14.500 18.500 22 10.500" {...line} />
    </>
  ),
  'claude-fundamentals': (
    <>
      <path
        d="M8 3h12l7 7v15a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z"
        style={soft}
      />
      <path d="M10 13h8M10 18h11M10 23h5" {...line} />
    </>
  ),
  'google-gemini': (
    <>
      <path d="M12 4q2 10 11 12-9 2-11 12-2-10-9-12 7-2 9-12Z" />
      <path
        d="M25 3q.8 4.300 5 5-4.200.8-5 5-.8-4.200-5-5 4.200-.7 5-5Z"
        style={soft}
      />
    </>
  ),
  'prompt-engineering': (
    <>
      <rect x="3" y="5" width="26" height="22" rx="5" style={soft} />
      <path d="M9 12l4 4-4 4M17 20h6" {...line} />
    </>
  ),
  notebooklm: (
    <>
      <rect x="7" y="3" width="21" height="26" rx="5" style={soft} />
      <path d="M4 10h6M4 16h6M4 22h6" {...line} />
      <path d="M16 3h7v11l-3.500-3L16 14Z" />
    </>
  ),
  'ai-job-search': (
    <>
      <rect x="3" y="10" width="22" height="17" rx="4" style={soft} />
      <path d="M10 9V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" {...line} />
      <circle cx="20" cy="19" r="5" {...line} />
      <path d="M24 23l4 4" {...line} />
    </>
  ),
  'presentation-making': (
    <>
      <rect x="3" y="4" width="26" height="18" rx="4" style={soft} />
      <path d="M16 22v3M10 29l6-4 6 4" {...line} />
      <path d="M13.500 9v8l7-4Z" />
    </>
  ),
  'no-code-productivity': (
    <>
      <rect x="3" y="3" width="12" height="12" rx="4" />
      <rect x="17" y="3" width="12" height="12" rx="4" style={soft} />
      <rect x="3" y="17" width="12" height="12" rx="4" style={soft} />
      <path d="M23 19v8M19 23h8" {...line} />
    </>
  ),
  'ai-visual-generation': (
    <>
      <rect x="3" y="4" width="26" height="24" rx="5" style={soft} />
      <circle cx="11" cy="12" r="3" />
      <path d="M5 25l7-7 4 4 5-7 7 9a4 4 0 0 1-3 3H8Z" />
    </>
  ),
  'ai-voice-audio': (
    <>
      <rect x="11" y="2" width="10" height="18" rx="5" />
      <path d="M6 15a10 10 0 0 0 20 0M16 25v4" {...line} style={soft} />
    </>
  ),
  'workflow-automation': (
    <>
      <path d="M9 9h9a5 5 0 0 1 5 5v5" {...line} style={soft} />
      <rect x="3" y="4" width="10" height="10" rx="3.500" />
      <rect x="18" y="18" width="11" height="11" rx="5.500" />
    </>
  ),
  'ai-assisted-coding': (
    <>
      <rect x="2" y="5" width="28" height="22" rx="5" style={soft} />
      <path d="M11 12l-4 4 4 4M21 12l4 4-4 4M17.500 11l-3 10" {...line} />
    </>
  ),
};

/** Draws into a parent <svg>, for use inside illustrations. */
export function CourseGlyphPaths({ id }: { id: CourseId }) {
  return <g fill="currentColor">{glyphs[id]}</g>;
}

export function CourseGlyph({
  id,
  className,
}: {
  id: CourseId;
  className?: string;
}) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={className}>
      <CourseGlyphPaths id={id} />
    </svg>
  );
}
