import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { copy } from '@/copy';
import { footerPages, pendingLinks } from '@/features/navigation/links';
import { CoursesPage } from '@/pages/CoursesPage';
import { HomePage } from '@/pages/HomePage';
import {
  NotFoundPage,
  PendingPage,
  PendingRegisterPage,
} from '@/pages/PendingPage';

/** Fetched when somebody starts, so the homepage stays light. */
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage'));

const pendingPages = [
  ...pendingLinks.map(({ to, label }) => ({ to, heading: copy.nav[label] })),
  ...footerPages.map(({ to, label }) => ({ to, heading: copy.footer[label] })),
];

export function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:slug" element={<CoursesPage />} />
        <Route path="/register" element={<PendingRegisterPage />} />
        {pendingPages.map(({ to, heading }) => (
          <Route
            key={to}
            path={to}
            element={<PendingPage heading={heading} />}
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      {/* Full screen: no site header, footer or marketing. */}
      <Route
        path="/onboarding/:step?"
        element={
          <Suspense>
            <OnboardingPage />
          </Suspense>
        }
      />
    </Routes>
  );
}
