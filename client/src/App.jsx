import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { RouterProvider } from "react-router/dom";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallback from '@components/ErrorFallback/ErrorFallback';
import PageLoader from '@components/PageLoader/PageLoader';
import ProtectedRoute from '@components/ProtectedRoute/ProtectedRoute';
import { useAuthStore } from '@store/authStore';

// ── Lazy pages ───────────────────────────────────────────────────
const Website   = lazy(() => import('@pages/website/Website'));
const Dashboard = lazy(() => import('@pages/dashboard/Dashboard'));
const Login      = lazy(() => import('@pages/login/Login'));
const About      = lazy(() => import('@pages/about/About'));

const withSuspense = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

const isAppSubdomain = window.location.hostname.startsWith('app.');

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
      {path: '/', element: withSuspense(Dashboard), exact: true },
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
