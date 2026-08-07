import React from 'react';
import { motion } from 'framer-motion';
import {
  BedDouble, Shirt, Receipt, Wrench, Bell,
  Package, UserCheck, UtensilsCrossed, Map, Shield,
} from 'lucide-react';
import StudentLayout from '../../layouts/StudentLayout';
import Card from '../../components/ui/Card';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';

const quickActions = [
  { icon: Shirt, label: 'Laundry', path: '/student/laundry', color: 'bg-primary-100 text-primary-600' },
  { icon: UtensilsCrossed, label: 'Mess', path: '/student/mess', color: 'bg-cta-100 text-cta-600' },
  { icon: Wrench, label: 'Complaint', path: '/student/complaints', color: 'bg-accent-100 text-accent-600' },
  { icon: UserCheck, label: 'Visitor', path: '/student/visitors', color: 'bg-success-50 text-success-700' },
  { icon: Package, label: 'Parcel', path: '/student/parcels', color: 'bg-danger-50 text-danger-500' },
  { icon: Bell, label: 'Notices', path: '/student/notices', color: 'bg-primary-100 text-primary-600' },
  { icon: Map, label: 'Services', path: '/student/services', color: 'bg-cta-100 text-cta-600' },
  { icon: Shield, label: 'SOS', path: '/student/sos', color: 'bg-danger-50 text-danger-500' },
];

import AIChatWidget from '../../components/AIChatWidget';

const StudentHome = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  return (
    <StudentLayout>
      <div className="px-4 py-6 max-w-lg mx-auto">
        {/* Room status card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-primary p-6 text-white mb-6 relative overflow-hidden"
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
          <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-white/70 text-sm mb-1">Your Room</p>
            <p className="font-heading font-bold text-3xl mb-0.5">
              {user?.roomNumber ? `Room ${user.roomNumber}` : 'Room 101'}
            </p>
            <p className="text-white/70 text-sm">Bed A · Floor 1 · AC Double Sharing</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="text-center">
                <p className="text-white/70 text-xs">Rent</p>
                <p className="font-bold text-lg">₹8,000</p>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <p className="text-white/70 text-xs">Due Date</p>
                <p className="font-bold text-lg">15 Aug</p>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div className="text-center">
                <p className="text-white/70 text-xs">Status</p>
                <p className="font-bold text-sm text-cta-300">Active</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Notices banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-cta-50 dark:bg-cta-900/20 border border-cta-100 dark:border-cta-800 mb-6 cursor-pointer"
          onClick={() => navigate('/student/notices')}
        >
          <Bell className="w-5 h-5 text-cta-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-cta-700 dark:text-cta-300 truncate">
              📢 Maintenance alert & Sunday Mess Special Menu published
            </p>
          </div>
          <span className="badge-warning badge shrink-0">Important</span>
        </motion.div>

        {/* Quick actions */}
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-3 mb-6">
          {quickActions.map((action, i) => (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(action.path)}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white dark:bg-surface-dark-1 border border-primary-100 dark:border-white/5 shadow-card"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>
                <action.icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-gray-600 dark:text-gray-400">{action.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Recent activity */}
        <h2 className="section-title">My Recent Activity</h2>
        <div className="space-y-3">
          {[
            { icon: Wrench, title: 'Wi-Fi Maintenance Ticket', status: 'In Progress', statusClass: 'badge-accent', time: 'Today' },
            { icon: Shirt, title: 'Laundry Pickup — 5 Clothes', status: 'Delivered', statusClass: 'badge-success', time: 'Yesterday' },
            { icon: Receipt, title: 'Rent Payment — August 2026', status: 'Paid', statusClass: 'badge-success', time: '3 days ago' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card p-4 flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-white/5 flex items-center justify-center">
                <item.icon className="w-5 h-5 text-primary-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-primary-950 dark:text-white truncate">{item.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
              </div>
              <span className={`badge ${item.statusClass} shrink-0`}>{item.status}</span>
            </motion.div>
          ))}
        </div>

        <AIChatWidget />
      </div>
    </StudentLayout>
  );
};

export default StudentHome;
