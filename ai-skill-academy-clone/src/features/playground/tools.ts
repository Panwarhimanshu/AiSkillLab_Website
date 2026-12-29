import type { FeaturedId } from '@/features/catalogue/courses';
import { canvaActivity } from './activities/CanvaActivity';
import { chatGptActivity } from './activities/ChatGptActivity';
import { formsActivity } from './activities/FormsActivity';
import { gmailActivity } from './activities/GmailActivity';
import { linkedInActivity } from './activities/LinkedInActivity';
import { sheetsActivity } from './activities/SheetsActivity';
import type { AnyActivity } from './activity';

/** Rotation order. Each tool uses the ID of its course in the catalogue. */
export const toolIds = [
  'chatgpt-fundamentals',
  'google-sheets',
  'canva',
  'gmail',
  'linkedin',
  'google-forms',
] as const satisfies readonly FeaturedId[];

export type ToolId = (typeof toolIds)[number];

export const activities: Record<ToolId, AnyActivity> = {
  'chatgpt-fundamentals': chatGptActivity,
  'google-sheets': sheetsActivity,
  canva: canvaActivity,
  gmail: gmailActivity,
  linkedin: linkedInActivity,
  'google-forms': formsActivity,
};
