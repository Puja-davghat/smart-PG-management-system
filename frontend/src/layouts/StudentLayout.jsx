import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BedDouble, Receipt, Shirt, UtensilsCrossed,
  Wrench, Package, UserCheck, Bell, LogOut, Home, User, ShieldAlert, Sparkles, X, Moon, Sun
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import useAuthStore from '../store/useAuthStore';
import { authAPI } from '../api/auth';
import toast from 'react-hot-toast';
import NotificationBell from '../components/NotificationBell';
import BackgroundImageSlider from '../components/BackgroundImageSlider';

const primaryStudentNav = [
  { label: 'Home', icon: Home, path: '/student' },
  { label: 'My Room', icon: BedDouble, path: '/student/room' },
  { label: 'Pay Rent', icon: Receipt, path: '/student/payments' },
  { label: 'Laundry', icon: Shirt, path: '/student/laundry' },
  { label: 'Mess', icon: UtensilsCrossed, path: '/student/mess' },
];

const secondaryStudentNav = [
  { label: 'Complaints & Maintenance', icon: Wrench, path: '/student/complaints' },
  { label: 'Courier Parcels', icon: Package, path: '/student/parcels' },
  { label: 'Visitor Pass Management', icon: UserCheck, path: '/student/visitors' },
  { label: 'Announcements & Notices', icon: Bell, path: '/student/notices' },
  { label: 'Emergency SOS Alert', icon: ShieldAlert, path: '/student/sos' },
];

const StudentLayout = ({ children }) => {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch (_) {}
    clearAuth();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <BackgroundImageSlider overlayOpacity="bg-slate-950/80">
      <div className="flex flex-col min-h-screen">
        {/* Mobile-first top header with Glassmorphism */}
        <header className="sticky top-0 z-30 px-4 py-3 bg-slate-900/80 backdrop-blur-2xl border-b border-slate-800 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
            <div>
              <p className="font-extrabold text-sm text-white leading-tight">
                Hi, {user?.name?.split(' ')[0] || 'Resident'} 👋
              </p>
              <span className="text-[10px] font-bold text-teal-400 bg-teal-500/10 border border-teal-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                {user?.roomNumber ? `Room #${user.roomNumber}` : 'Student Living Portal'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 pb-24 max-w-5xl mx-auto w-full px-4 pt-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>

        {/* More Services Bottom Sheet Drawer */}
        <AnimatePresence>
          {moreMenuOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/70 backdrop-blur-sm">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="bg-slate-900 rounded-t-3xl border-t border-slate-800 p-6 space-y-4 max-h-[80vh] overflow-y-auto text-white"
              >
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-teal-400" /> Additional Resident Services
                  </h3>
                  <button onClick={() => setMoreMenuOpen(false)} className="p-2 text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  {secondaryStudentNav.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMoreMenuOpen(false)}
                      className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-800/80 hover:bg-blue-600/30 text-xs font-bold text-slate-200 transition-colors border border-slate-700/50"
                    >
                      <div className="p-2 rounded-xl bg-slate-700 text-blue-400 shadow-sm">
                        <item.icon className="w-4 h-4" />
                      </div>
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 font-bold text-xs hover:bg-rose-500/30 transition-all"
                >
                  <LogOut className="w-4 h-4" /> Sign Out of Student Account
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Bottom Navigation Bar (Mobile-first Floating Dock) */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-2xl border-t border-slate-800 px-3 py-2">
          <div className="flex items-center justify-around max-w-lg mx-auto">
            {primaryStudentNav.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/student'}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition-all duration-200 ${
                    isActive
                      ? 'text-teal-400 font-extrabold scale-105'
                      : 'text-slate-400 font-medium hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 text-teal-400' : ''}`} />
                    <span className="text-[10px] tracking-tight">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}

            <button
              onClick={() => setMoreMenuOpen(true)}
              className="flex flex-col items-center gap-1 px-3 py-1.5 text-slate-400 hover:text-white font-medium"
            >
              <User className="w-5 h-5" />
              <span className="text-[10px] tracking-tight">More</span>
            </button>
          </div>
        </nav>
      </div>
    </BackgroundImageSlider>
  );
};

export default StudentLayout;
