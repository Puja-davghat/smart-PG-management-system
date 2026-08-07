import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Building2, BedDouble, Users, Receipt,
  Shirt, UtensilsCrossed, Wrench, Package, UserCheck,
  Bell, BarChart3, Settings, LogOut, ChevronLeft, ChevronRight,
  Moon, Sun, Menu, X, Shield, Sparkles
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import NotificationBell from '../components/NotificationBell';
import useAuthStore from '../store/useAuthStore';
import { authAPI } from '../api/auth';
import toast from 'react-hot-toast';
import BackgroundImageSlider from '../components/BackgroundImageSlider';

const adminNavItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Rooms & Beds', icon: BedDouble, path: '/admin/rooms' },
  { label: 'Students', icon: Users, path: '/admin/students' },
  { label: 'Rent & Payments', icon: Receipt, path: '/admin/payments' },
  { label: 'Laundry Desk', icon: Shirt, path: '/laundry-admin' },
  { label: 'Mess & Food', icon: UtensilsCrossed, path: '/admin/mess' },
  { label: 'Complaints', icon: Wrench, path: '/admin/complaints' },
  { label: 'Parcels', icon: Package, path: '/admin/parcels' },
  { label: 'Visitors', icon: UserCheck, path: '/admin/visitors' },
  { label: 'Notices', icon: Bell, path: '/admin/notices' },
  { label: 'Reports', icon: BarChart3, path: '/admin/reports' },
];

export const useDarkMode = () => {
  const [dark, setDark] = useState(() => {
    const stored = localStorage.getItem('pg-dark-mode');
    if (stored) return stored === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const toggle = () => {
    setDark((prev) => {
      const next = !prev;
      localStorage.setItem('pg-dark-mode', next);
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, []);

  return [dark, toggle];
};

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, toggleDark] = useDarkMode();
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (_) {}
    clearAuth();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900/90 backdrop-blur-2xl border-r border-slate-800 text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center shadow-lg shadow-blue-600/30 shrink-0">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <p className="font-extrabold text-base text-white leading-none">Smart PG</p>
              <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">Owner Control</span>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {adminNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
              } ${collapsed ? 'justify-center px-2' : ''}`
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom User Section */}
      <div className="p-3 border-t border-slate-800 space-y-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 p-2.5 rounded-2xl text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>Sign Out</span>}
        </button>

        {!collapsed && (
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-400 capitalize truncate">{user?.role || 'PG Admin'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <BackgroundImageSlider overlayOpacity="bg-slate-950/80">
      <div className="flex h-screen overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className={`hidden md:block transition-all duration-300 z-30 ${collapsed ? 'w-20' : 'w-64'}`}>
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 md:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="relative w-72 max-w-[80vw] h-full z-10"
              >
                {sidebarContent}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Navbar */}
          <header className="h-16 px-6 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between shrink-0 z-20 text-white">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Shield className="w-4 h-4 text-teal-400" />
              <span>Smart PG Management System • Admin Desk • {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <NotificationBell />
              <Avatar name={user?.name} src={user?.avatar} size="sm" />
            </div>
          </header>

          {/* Scrollable Page Body */}
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </BackgroundImageSlider>
  );
};

export default AdminLayout;
