import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Building2, Users, CreditCard, BarChart3,
  LogOut, Settings, Shield, Moon, Sun,
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import useAuthStore from '../store/useAuthStore';
import { authAPI } from '../api/auth';
import toast from 'react-hot-toast';
import { useDarkMode } from './AdminLayout';

const superAdminNav = [
  { label: 'Overview', icon: LayoutDashboard, path: '/superadmin' },
  { label: 'Properties', icon: Building2, path: '/superadmin/properties' },
  { label: 'Users', icon: Users, path: '/superadmin/users' },
  { label: 'Subscriptions', icon: CreditCard, path: '/superadmin/subscriptions' },
  { label: 'Analytics', icon: BarChart3, path: '/superadmin/analytics' },
  { label: 'Settings', icon: Settings, path: '/superadmin/settings' },
];

const SuperAdminLayout = ({ children }) => {
  const [dark, toggleDark] = useDarkMode();
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch (_) {}
    clearAuth();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col bg-primary-950 text-white border-r border-white/5 shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-300" />
          </div>
          <div>
            <p className="font-heading font-bold text-sm">Smart PG</p>
            <p className="text-xs text-primary-400">Super Admin Console</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {superAdminNav.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/superadmin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white/15 text-white font-semibold'
                    : 'text-primary-300 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <button onClick={toggleDark} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-primary-300 hover:bg-white/8 hover:text-white w-full transition-all">
            {dark ? <Sun className="w-5 h-5 text-cta-400" /> : <Moon className="w-5 h-5" />}
            <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 w-full transition-all">
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Logout</span>
          </button>
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-primary-400">Super Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden bg-surface-50 dark:bg-surface-dark">
        <main className="flex-1 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
