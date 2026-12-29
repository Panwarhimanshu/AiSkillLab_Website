/**
 * The one course catalogue. The menu, carousel, category sections, previews and
 * pricing all read from here. Replace it with API data when that exists.
 *
 * `launch` marks the six courses planned for the first release. It is an
 * editorial setting, not proof that a course can be bought.
 */
export const categories = [
  {
    id: 'digital',
    name: 'Digital Productivity',
    summary: 'Get everyday work done in the tools most teams already use.',
    headline: ['Work smarter,', 'every day.'],
    pitch:
      'Master Gmail, Google Sheets, Canva and other everyday tools to organise your work and save time.',
    action: 'Explore Productivity Courses',
  },
  {
    id: 'workplace',
    name: 'Professional & Workplace Skills',
    summary:
      'Present yourself well and keep customers, orders and teams on track.',
    headline: ['Get ready for', 'the workplace.'],
    pitch:
      'Build your professional identity, communicate confidently and understand how modern businesses operate.',
    action: 'Explore Workplace Courses',
  },
  {
    id: 'ai',
    name: 'AI & Academic Productivity',
    summary: 'Use AI to study and write, and check what it tells you.',
    headline: ['Make AI', 'work for you.'],
    pitch:
      'Use ChatGPT, Claude and Gemini to research faster, understand difficult topics and improve your productivity.',
    action: 'Explore AI Courses',
  },
  {
    id: 'creative',
    name: 'Creative & Applied Skills',
    summary: 'Make slides, sound, images and small tools people can use.',
    headline: ['Turn ideas', 'into reality.'],
    pitch:
      'Create visuals, presentations and automated workflows with modern digital tools.',
    action: 'Explore Creative Courses',
  },
] as const;

export type Category = (typeof categories)[number];
export type CategoryId = Category['id'];

type CourseBase = {
  name: string;
  category: CategoryId;
  /** One thing the learner will be able to do. Draft copy. */
  outcome: string;
};

type CourseRecord = CourseBase &
  (
    | { status: 'launch'; description: string; skills: readonly string[] }
    | { status: 'upcoming' }
  );

const records = {
  gmail: {
    name: 'Gmail',
    category: 'digital',
    status: 'launch',
    outcome: 'Write a clear follow-up email.',
    description:
      'Write professional emails, organise your inbox and manage everyday communication.',
    skills: [
      'Choose a subject line that says what you need',
      'Write a formal request with a clear deadline',
      'Follow up politely when nobody replies',
    ],
  },
  'google-workspace': {
    name: 'Google Workspace',
    category: 'digital',
    status: 'upcoming',
    outcome: 'Organise a shared project folder.',
  },
  'google-forms': {
    name: 'Google Forms',
    category: 'digital',
    status: 'launch',
    outcome: 'Collect registrations for a workshop.',
    description:
      'Create registration forms, surveys and feedback questionnaires.',
    skills: [
      'Pick the right type for each question',
      'Decide which answers must be required',
      'Test a form before you share it',
    ],
  },
  'google-sheets': {
    name: 'Google Sheets',
    category: 'digital',
    status: 'launch',
    outcome: 'Build a monthly budget.',
    description:
      'Organise data, build budgets and perform everyday calculations using spreadsheets.',
    skills: [
      'Enter and organise your expenses',
      'Calculate totals with formulas',
      'Compare your spending with a target',
    ],
  },
  'zoom-google-meet': {
    name: 'Zoom & Google Meet',
    category: 'digital',
    status: 'upcoming',
    outcome: 'Host a meeting and share a presentation.',
  },
  canva: {
    name: 'Canva',
    category: 'digital',
    status: 'launch',
    outcome: 'Design a poster for a campus event.',
    description:
      'Create presentations, social media graphics and posters without prior design experience.',
    skills: [
      'Make the most important words stand out',
      'Choose colours and fonts that stay readable',
      'Tell readers when to come and how to register',
    ],
  },
  linkedin: {
    name: 'LinkedIn',
    category: 'workplace',
    status: 'launch',
    outcome: 'Write a stronger profile headline.',
    description:
      'Build a professional profile and present your skills confidently.',
    skills: [
      'Name your role and a skill in your headline',
      'Support each claim with an example',
      'Rewrite a complete sample profile',
    ],
  },
  'whatsapp-business': {
    name: 'WhatsApp Business',
    category: 'workplace',
    status: 'upcoming',
    outcome: 'Organise customer replies.',
  },
  'google-business-profile': {
    name: 'Google Business Profile',
    category: 'workplace',
    status: 'upcoming',
    outcome: 'Update a business listing.',
  },
  'crm-fundamentals': {
    name: 'CRM Fundamentals',
    category: 'workplace',
    status: 'upcoming',
    outcome: 'Track an enquiry through follow-up.',
  },
  'erp-fundamentals': {
    name: 'ERP Fundamentals',
    category: 'workplace',
    status: 'upcoming',
    outcome: 'Trace an order from stock to invoice.',
  },
  'lms-fundamentals': {
    name: 'LMS Fundamentals',
    category: 'workplace',
    status: 'upcoming',
    outcome: 'Organise a lesson and track progress.',
  },
  'chatgpt-fundamentals': {
    name: 'ChatGPT Fundamentals',
    category: 'ai',
    status: 'launch',
    outcome: 'Check whether an AI answer is supported.',
    description:
      'Learn to write effective prompts, explore ideas and check AI-generated answers confidently.',
    skills: [
      'Write a prompt with the facts it needs',
      'Spot a claim the source never made',
      'Draft an enquiry and list what to verify',
    ],
  },
  'claude-fundamentals': {
    name: 'Claude Fundamentals',
    category: 'ai',
    status: 'upcoming',
    outcome: 'Summarise a long document.',
  },
  'google-gemini': {
    name: 'Google Gemini',
    category: 'ai',
    status: 'upcoming',
    outcome: 'Turn rough notes into a plan.',
  },
  'prompt-engineering': {
    name: 'Prompt Engineering',
    category: 'ai',
    status: 'upcoming',
    outcome: 'Improve a prompt with precise constraints.',
  },
  notebooklm: {
    name: 'NotebookLM',
    category: 'ai',
    status: 'upcoming',
    outcome: 'Build a study guide from your sources.',
  },
  'ai-job-search': {
    name: 'AI-Assisted Job Search',
    category: 'ai',
    status: 'upcoming',
    outcome: 'Match your experience to a vacancy.',
  },
  'presentation-making': {
    name: 'Presentation Making',
    category: 'creative',
    status: 'upcoming',
    outcome: 'Turn a project into a short slide deck.',
  },
  'no-code-productivity': {
    name: 'No-Code Productivity',
    category: 'creative',
    status: 'upcoming',
    outcome: 'Build a simple task tracker.',
  },
  'ai-visual-generation': {
    name: 'AI Visual Generation',
    category: 'creative',
    status: 'upcoming',
    outcome: 'Refine an image from a visual brief.',
  },
  'ai-voice-audio': {
    name: 'AI Voice & Audio',
    category: 'creative',
    status: 'upcoming',
    outcome: 'Edit a short voiceover.',
  },
  'workflow-automation': {
    name: 'Workflow Automation',
    category: 'creative',
    status: 'upcoming',
    outcome: 'Connect a form to a follow-up task.',
  },
  'ai-assisted-coding': {
    name: 'AI-Assisted Coding',
    category: 'creative',
    status: 'upcoming',
    outcome: 'Build and test a small feature.',
  },
} as const satisfies Record<string, CourseRecord>;

export type CourseId = keyof typeof records;
export type Course = CourseRecord & { id: CourseId };
export type LaunchCourse = Extract<Course, { status: 'launch' }>;

export const courses: readonly Course[] = (
  Object.keys(records) as CourseId[]
).map((id) => ({ id, ...records[id] }));

const byId = new Map<string, Course>(courses.map((item) => [item.id, item]));

export const findCourse = (id: string | undefined) => byId.get(id ?? '');

const isLaunch = (course: Course): course is LaunchCourse =>
  course.status === 'launch';

/** Carousel order. An editorial choice that can be changed freely. */
const featuredOrder = [
  'chatgpt-fundamentals',
  'canva',
  'linkedin',
  'google-sheets',
  'gmail',
  'google-forms',
] as const satisfies readonly CourseId[];

export type FeaturedId = (typeof featuredOrder)[number];

export const launchCourses = featuredOrder
  .map((id) => byId.get(id))
  .filter((course) => course !== undefined)
  .filter(isLaunch) as readonly (LaunchCourse & { id: FeaturedId })[];

export const upcomingCourses = courses.filter((course) => !isLaunch(course));

export const coursesIn = (category: CategoryId) =>
  courses.filter((course) => course.category === category);
