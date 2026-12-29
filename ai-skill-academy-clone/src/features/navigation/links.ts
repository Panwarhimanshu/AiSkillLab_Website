export const resourceLinks = [
  { to: '/resources/templates', label: 'templates' },
  { to: '/resources/prompts', label: 'prompts' },
] as const;

/** Footer pages waiting for approved content. */
export const footerPages = [
  { to: '/verify', label: 'verify' },
  { to: '/refund-policy', label: 'refunds' },
  { to: '/help', label: 'help' },
  { to: '/privacy', label: 'privacy' },
  { to: '/terms', label: 'terms' },
] as const;

/** Every navigation destination that is not built yet. */
export const pendingLinks = [
  { to: '/practice', label: 'practice' },
  { to: '/leaderboard', label: 'leaderboard' },
  ...resourceLinks,
  { to: '/about', label: 'about' },
  { to: '/contact', label: 'contact' },
  { to: '/login', label: 'login' },
] as const;
