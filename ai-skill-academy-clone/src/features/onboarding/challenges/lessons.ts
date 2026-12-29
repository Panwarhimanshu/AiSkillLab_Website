import type { ToolId } from '@/features/playground/tools';
import type { AnyLesson } from '../challenge-types';
import { canvaLesson } from './CanvaLesson';
import { chatGptLesson } from './ChatGptLesson';
import { formsLesson } from './FormsLesson';
import { gmailLesson } from './GmailLesson';
import { linkedInLesson } from './LinkedInLesson';
import { sheetsLesson } from './SheetsLesson';

/** Three challenges for each launch tool, by catalogue ID. */
export const lessons: Record<ToolId, AnyLesson> = {
  'chatgpt-fundamentals': chatGptLesson,
  'google-sheets': sheetsLesson,
  canva: canvaLesson,
  gmail: gmailLesson,
  linkedin: linkedInLesson,
  'google-forms': formsLesson,
};
