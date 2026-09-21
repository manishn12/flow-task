import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { RouterProvider } from "react-router/dom";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallback from '@components/ErrorFallback/ErrorFallback';
import PageLoader from '@components/PageLoader/PageLoader';
import ProtectedRoute from '@components/ProtectedRoute/ProtectedRoute';
import { useAuthStore } from '@store/authStore';
import { APP_HOSTNAME } from '@utils/env';

// ── Lazy pages ───────────────────────────────────────────────────
const Website  = lazy(() => import('@pages/website/Website'));
const Dashboard = lazy(() => import('@pages/dashboard/Dashboard'));
const Login    = lazy(() => import('@pages/login/Login'));
const About    = lazy(() => import('@pages/about/About'));
const Overview = lazy(() => import('@pages/dashboard/Overview/Overview'));
const Teams    = lazy(() => import('@pages/dashboard/Teams/Teams'));
const Members  = lazy(() => import('@pages/dashboard/Members/Members'));
const Settings = lazy(() => import('@pages/dashboard/Settings/Settings'));
const Todos    = lazy(() => import('@pages/dashboard/Todos/Todos'));

const withSuspense = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

const isAppSubdomain = window.location.hostname === APP_HOSTNAME;

if (isAppSubdomain) {
  localStorage.setItem('flowtask-visited', 'true');
  useAuthStore.getState().initAuth();
}

// routers must live at module scope — inside a component they reinitialize on every render
const marketingRouter = createBrowserRouter([
  { path: '/', element: withSuspense(Website) },
  { path: '*', element: <Navigate to="/" replace /> },
]);

const appRouter = createBrowserRouter([
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: withSuspense(Dashboard),
        children: [
          { path: '/',        element: withSuspense(Overview) },
          { path: '/teams',   element: withSuspense(Teams) },
          {path: '/members', element: withSuspense(Members)},
          {path: '/settings', element: withSuspense(Settings)},
          {path: '/todos', element: withSuspense(Todos)},
        ]
      },
      {path: '/about', element: withSuspense(About), exact: true },
    ]
  },
  { path: '/login',  element: withSuspense(Login) },
  { path: '/signup', element: withSuspense(Login) },
  { path: '*',       element: <Navigate to="/" replace /> },
]);

function App() {
  const router = isAppSubdomain ? appRouter : marketingRouter;

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}

export default App;
