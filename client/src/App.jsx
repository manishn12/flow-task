import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallback from '@components/ErrorFallback/ErrorFallback';
import PageLoader from '@components/PageLoader/PageLoader';

const Website   = lazy(() => import('@pages/website/Website'));
const Dashboard = lazy(() => import('@pages/dashboard/Dashboard'));

const wrap = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

const marketingRouter = createBrowserRouter([
  { path: '/',  element: wrap(Website) },
  { path: '*',  element: <Navigate to="/" replace /> },
]);

const appRouter = createBrowserRouter([
  { path: '/dashboard', element: wrap(Dashboard) },
  { path: '/',          element: <Navigate to="/dashboard" replace /> },
  { path: '*',          element: <Navigate to="/dashboard" replace /> },
]);

const isAppSubdomain = window.location.hostname.startsWith('app.');

// mark as returning user on first load of the app subdomain
if (isAppSubdomain) {
  localStorage.setItem('flowtask-visited', 'true');
}

function App() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <RouterProvider router={isAppSubdomain ? appRouter : marketingRouter} />
    </ErrorBoundary>
  );
}

export default App;
