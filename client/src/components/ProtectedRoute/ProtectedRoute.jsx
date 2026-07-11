import { Navigate, Outlet, useLocation } from 'react-router';
import PageLoader from '@components/PageLoader/PageLoader';
// import useAuthStore from '@store/authStore';

const ProtectedRoute = () => {
  // const status   = useAuthStore((s) => s.status);
  const status = 'unauthenticated'; // TODO: replace with actual auth status from store
  const location = useLocation();

  if (status === 'idle' || status === 'loading') {
    return <PageLoader />;
  }

  if (status === 'unauthenticated') {
    // preserve the page user was trying to reach
    return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
