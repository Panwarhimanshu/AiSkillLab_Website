import { createHashRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Lesson from './pages/Lesson';
import Syllabus from './pages/Syllabus';
import Learning from './pages/Learning';
import Plans from './pages/Plans';
import AccountPage from './pages/Account';
import About from './pages/About';

// Same hash routes as the prototype (#workshops, #workshop/3/catalog, …), now as #/workshops etc.
const createAppRouter = () => createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: 'workshops/:track?', element: <Catalog /> },
      { path: 'search', element: <Catalog search /> },
      { path: 'workshop/:index/:from?', element: <Lesson /> },
      { path: 'tracks', element: <Syllabus mode="tracks" /> },
      { path: 'syllabus-view', element: <Syllabus mode="syllabus-view" /> },
      { path: 'learning', element: <Learning /> },
      { path: 'plans', element: <Plans /> },
      { path: 'login', element: <AccountPage kind="login" /> },
      { path: 'premium', element: <AccountPage kind="premium" /> },
      { path: 'account', element: <AccountPage kind="account" /> },
      { path: 'about', element: <About /> },
      { path: '*', element: <Home /> },
    ],
  },
]);

// Created on first render (once, even under StrictMode) so the hash upgrade in main.tsx runs before the router reads the URL.
let router: ReturnType<typeof createAppRouter> | undefined;

export default function App() {
  router ??= createAppRouter();
  return <RouterProvider router={router} />;
}
