import { lab } from '../content';
import type { Track, Workshop } from '../types';

export { lab };

// Digital track first, then AI. Codes follow the order within each track.
export const courses: Workshop[] = [...lab.workshops].sort((a, b) => Number(a.track === 'ai') - Number(b.track === 'ai'));
export const tracks: Track[] = (['digital', 'ai'] as const).filter(t => courses.some(c => c.track === t));
export const count = (t: Track) => courses.filter(c => c.track === t).length;
const nums = { digital: 0, ai: 0 };
export const code: string[] = courses.map(c => (c.track === 'ai' ? 'A' : '') + (++nums[c.track]));
export const trackName = (t: Track) => lab[`${t}Name`];
export const trackIntro = (t: Track) => lab[`${t}Intro`];
export const all = () => [...courses.keys()];
export const indexOf = (id: string) => courses.findIndex(c => c.id === id);
export const validImage = (v: string) => /^data:image\/(webp|png|jpeg);base64,/i.test(v);
