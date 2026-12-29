import type { CourseId } from '@/features/catalogue/courses';
import type { Material } from '@/components/art/materials';

/**
 * Every official product logo on the site: where it came from, and whether its
 * owner has approved our use. The files are the owners' own and are never
 * edited. Depth and light belong to the surface around them.
 *
 * Each logo works in all three sizes: `CourseIcon` for lists and controls,
 * and `CourseObject` for previews and the carousel, sized by its container.
 *
 * To take a logo down, set its status to `withheld`. Every place that shows it
 * then falls back to our own drawing.
 */
export type BrandStatus =
  | 'approved'
  /** On the site by Anurag's decision of 23 December 2026, before approval. */
  | 'awaiting-approval'
  | 'withheld';

export type Brand = {
  product: string;
  /** Used small and flat. */
  file: string;
  /** The owner's version for larger sizes or this surface, where it differs. */
  tileFile?: string;
  format: 'svg' | 'png' | 'webp';
  source: string;
  /** The owner's rules for using it. */
  terms: string;
  status: BrandStatus;
  /** Balances files with different margins, so all marks look equally large. */
  scale: number;
  /** Width over height, for files that are not square. */
  ratio?: number;
  /** The raised surface. */
  surface: Material;
  /** A mark sits on the surface. An app icon or disc covers its whole face. */
  face: 'mark' | 'app-icon' | 'disc';
};

const GOOGLE_ICONS = 'https://www.gstatic.com/images/branding/productlogos';
const GOOGLE_TERMS =
  'https://about.google/brand-resource-center/brand-elements/#product-icons';

export const brands = {
  chatgpt: {
    product: 'ChatGPT',
    file: 'chatgpt-black.svg',
    tileFile: 'chatgpt-white.svg',
    format: 'svg',
    source: 'https://openai.com/brand/',
    terms: 'https://openai.com/brand/',
    status: 'awaiting-approval',
    scale: 1.95,
    surface: 'graphite',
    face: 'mark',
  },
  claude: {
    product: 'Claude',
    file: 'claude.svg',
    format: 'svg',
    source: 'https://www.anthropic.com/press-kit',
    terms: 'https://www.anthropic.com/legal/trademark-guidelines',
    status: 'awaiting-approval',
    scale: 0.96,
    surface: 'ivory',
    face: 'mark',
  },
  canva: {
    product: 'Canva',
    // Canva asks for the C below 50px and its full name above.
    file: 'canva-icon.svg',
    tileFile: 'canva.svg',
    format: 'svg',
    source: 'https://www.canva.dev/assets/connect/Canva-logos.zip',
    terms: 'https://www.canva.dev/docs/apps/rest-apis/brand-guidelines/',
    status: 'awaiting-approval',
    scale: 0.94,
    surface: 'violet',
    face: 'disc',
  },
  gmail: {
    product: 'Gmail',
    file: 'gmail.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/gmail_2026/v2/web/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.06,
    surface: 'white',
    face: 'mark',
  },
  'google-sheets': {
    product: 'Google Sheets',
    file: 'google-sheets.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/sheets_2026q3/v1/web/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.14,
    surface: 'mint',
    face: 'mark',
  },
  'google-forms': {
    product: 'Google Forms',
    file: 'google-forms.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/forms_2026q3/v1/web/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.1,
    surface: 'lilac',
    face: 'mark',
  },
  'google-meet': {
    product: 'Google Meet',
    file: 'google-meet.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/meet_2026/v2/web/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.06,
    surface: 'white',
    face: 'mark',
  },
  'google-drive': {
    product: 'Google Drive',
    file: 'google-drive.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/drive_2026/v2/web/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.06,
    surface: 'white',
    face: 'mark',
  },
  'google-calendar': {
    product: 'Google Calendar',
    file: 'google-calendar.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/calendar_2026/v2/web/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.06,
    surface: 'white',
    face: 'mark',
  },
  'google-docs': {
    product: 'Google Docs',
    file: 'google-docs.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/docs_2026/v2/web/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.02,
    surface: 'white',
    face: 'mark',
  },
  'google-gemini': {
    product: 'Google Gemini',
    // The original is a 250KB SVG around a picture. This is that file at 512px.
    file: 'google-gemini.webp',
    format: 'webp',
    source: 'https://workspace.google.com/',
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.08,
    surface: 'white',
    face: 'mark',
  },
  notebooklm: {
    // Google now calls this product Gemini Notebook, with this logo.
    product: 'NotebookLM',
    file: 'notebooklm.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/gemini_notebook/v1/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.04,
    surface: 'white',
    face: 'mark',
  },
  'google-business-profile': {
    product: 'Google Business Profile',
    file: 'google-business-profile.svg',
    format: 'svg',
    source: `${GOOGLE_ICONS}/google_my_business/v7/192px.svg`,
    terms: GOOGLE_TERMS,
    status: 'awaiting-approval',
    scale: 1.02,
    surface: 'sky',
    face: 'mark',
  },
  linkedin: {
    product: 'LinkedIn',
    // Wider than tall: the registered sign sits outside the blue square.
    file: 'linkedin.png',
    ratio: 635 / 540,
    format: 'png',
    source: 'https://brand.linkedin.com/in-logo',
    terms: 'https://brand.linkedin.com/policies',
    status: 'awaiting-approval',
    scale: 0.88,
    surface: 'white',
    face: 'mark',
  },
  'whatsapp-business': {
    product: 'WhatsApp Business',
    file: 'whatsapp-business.webp',
    format: 'webp',
    source: 'https://apps.apple.com/app/id1386412985',
    terms: 'https://about.meta.com/brand/resources/whatsapp/whatsapp-brand/',
    status: 'awaiting-approval',
    scale: 0.94,
    surface: 'green',
    face: 'app-icon',
  },
  zoom: {
    product: 'Zoom',
    file: 'zoom.webp',
    format: 'webp',
    source: 'https://apps.apple.com/app/id546505307',
    terms: 'https://explore.zoom.us/docs/en-us/brandguidelines.html',
    status: 'awaiting-approval',
    scale: 0.94,
    surface: 'blue',
    face: 'app-icon',
  },
} as const satisfies Record<string, Brand>;

export type BrandId = keyof typeof brands;

/** Courses about one product, or several. The rest have their own object. */
export const courseBrands: Partial<Record<CourseId, readonly BrandId[]>> = {
  gmail: ['gmail'],
  // Google has no single symbol for Workspace. It shows these apps together.
  'google-workspace': [
    'gmail',
    'google-drive',
    'google-calendar',
    'google-docs',
  ],
  'google-forms': ['google-forms'],
  'google-sheets': ['google-sheets'],
  'zoom-google-meet': ['zoom', 'google-meet'],
  canva: ['canva'],
  linkedin: ['linkedin'],
  'whatsapp-business': ['whatsapp-business'],
  'google-business-profile': ['google-business-profile'],
  'chatgpt-fundamentals': ['chatgpt'],
  'claude-fundamentals': ['claude'],
  'google-gemini': ['google-gemini'],
  notebooklm: ['notebooklm'],
};

/** The logos to show for a course, or null if any of them is withheld. */
export function brandsFor(
  id: CourseId,
  registry: Record<BrandId, Brand> = brands,
): readonly Brand[] | null {
  const found = courseBrands[id]?.map((brand) => registry[brand]);
  return found?.every(({ status }) => status !== 'withheld') ? found : null;
}

export const brandUrl = (file: string) => `/assets/brands/${file}`;
