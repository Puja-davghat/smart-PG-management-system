import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

const ROLE_DASHBOARDS = {
  superAdmin: '/superadmin',
  admin: '/admin',
  pgOwner: '/admin',
  laundryAdmin: '/laundry-admin',
  warden: '/admin',
  student: '/student',
  staff: '/staff',
};

const Dashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role) {
      const dest = ROLE_DASHBOARDS[user.role] || '/login';
      navigate(dest, { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-dark">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
        <p className="text-gray-500 text-sm">Redirecting to your portal...</p>
      </div>
    </div>
  );
};

export default Dashboard;
