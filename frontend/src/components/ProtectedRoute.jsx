import React, { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { authAPI } from '../api/auth';
import usePropertyStore from '../store/usePropertyStore';

// Map roles to their home dashboard paths
const ROLE_DASHBOARDS = {
  superAdmin: '/superadmin',
  pgOwner: '/admin',
  warden: '/admin',
  student: '/student',
  staff: '/staff',
};

/**
 * ProtectedRoute — wraps routes that require auth + specific roles
 *
 * Usage:
 *   <ProtectedRoute roles={['pgOwner', 'warden']}>
 *     <AdminPage />
 *   </ProtectedRoute>
 */
const ProtectedRoute = ({ children, roles }) => {
  const { user, isAuthenticated, accessToken, setAuth, clearAuth } = useAuthStore();
  const { setCurrentProperty } = usePropertyStore();
  const location = useLocation();
  const hasFetched = useRef(false);

  // Rehydrate user on page reload if token exists but user is missing
  useEffect(() => {
    if (accessToken && !user && !hasFetched.current) {
      hasFetched.current = true;
      authAPI
        .getMe()
        .then((res) => {
          const { user: freshUser } = res.data.data;
          setAuth(freshUser, accessToken);
          if (freshUser.pgId) {
            setCurrentProperty(freshUser.pgId);
          }
        })
        .catch(() => {
          clearAuth();
        });
    }
  }, [accessToken, user, setAuth, clearAuth, setCurrentProperty]);

  // Not authenticated at all
  if (!isAuthenticated && !accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Auth state loading (token exists, waiting for rehydrate)
  if (accessToken && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-mesh">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary-600 border-t-transparent animate-spin" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  // Role check
  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    // Redirect to their correct dashboard
    const home = ROLE_DASHBOARDS[user?.role] || '/login';
    return <Navigate to={home} replace />;
  }

  return children;
};

export default ProtectedRoute;
export { ROLE_DASHBOARDS };
