export type Track = 'digital' | 'ai';

export interface Workshop {
  id: string;
  track: Track;
  tool: string;
  time: number;
  goal: string;
  title: string;
  task: string;
  steps: string[];
  url?: string;
  linkLabel?: string;
}

export interface LabConfig {
  name: string;
  headline: string;
  highlight: string;
  intro: string;
  cta: string;
  about: string;
  image: string;
  colors: Record<string, string>;
  digitalName: string;
  digitalIntro: string;
  aiName: string;
  aiIntro: string;
  workshops: Workshop[];
}
