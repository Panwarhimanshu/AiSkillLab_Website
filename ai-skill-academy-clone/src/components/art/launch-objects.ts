import type { ReactNode } from 'react';
import type { CourseId } from '@/features/catalogue/courses';
import {
  AnswerObject,
  EnvelopeObject,
  FormObject,
  PosterObject,
  ProfileObject,
  SheetObject,
} from './objects';

/** Our own drawings for the launch courses. Shown if a logo is withheld. */
export const objects: Partial<Record<CourseId, () => ReactNode>> = {
  'chatgpt-fundamentals': AnswerObject,
  canva: PosterObject,
  linkedin: ProfileObject,
  'google-sheets': SheetObject,
  gmail: EnvelopeObject,
  'google-forms': FormObject,
};
