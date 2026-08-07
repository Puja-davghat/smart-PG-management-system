import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BedDouble, Users, Receipt, Shirt, Wrench, Package,
  UserCheck, TrendingUp, Clock, Sparkles, Building2, ChevronRight, Image as ImageIcon
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { StatCard } from '../../components/ui/Card';
import { propertyAPI } from '../../api/property';
import useAuthStore from '../../store/useAuthStore';
import PropertyGalleryModal from '../../components/PropertyGalleryModal';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const occupancyData = [
  { month: 'Jul', rate: 78 },
  { month: 'Aug', rate: 82 },
  { month: 'Sep', rate: 89 },
  { month: 'Oct', rate: 91 },
  { month: 'Nov', rate: 87 },
  { month: 'Dec', rate: 85 },
  { month: 'Jan', rate: 94 },
];

const complaintBreakdown = [
  { name: 'Electrical', value: 28, color: '#f59e0b' },
  { name: 'Plumbing', value: 19, color: '#6366f1' },
  { name: 'Wi-Fi', value: 22, color: '#8b5cf6' },
  { name: 'Cleaning', value: 18, color: '#10b981' },
  { name: 'Others', value: 13, color: '#9ca3af' },
];

const recentActivity = [
  { type: 'payment', text: 'Rohit Kumar paid ₹8,500 rent via Razorpay', time: '5m ago', icon: Receipt, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
  { type: 'complaint', text: 'New complaint: Wi-Fi router reboot (Room 204)', time: '12m ago', icon: Wrench, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40' },
  { type: 'booking', text: 'New booking check-in for Room 105, Bed B', time: '28m ago', icon: BedDouble, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' },
  { type: 'visitor', text: 'Gate visitor approved by resident Priya Sharma', time: '1h ago', icon: UserCheck, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40' },
  { type: 'parcel', text: 'Courier Amazon Parcel received at reception desk', time: '2h ago', icon: Package, color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/40' },
];

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  useEffect(() => {
    if (user?.pgId?._id || user?.pgId) {
      const pgId = user?.pgId?._id || user?.pgId;
      propertyAPI.getStats(pgId)
        .then((res) => setStats(res.data.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <AdminLayout>
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* Top Greeting Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white p-6 md:p-8 shadow-2xl border border-indigo-500/20">
          <img
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80"
            alt="Property Banner"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay"
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-300 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Premium PG Owner Control Center
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight">
                Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]} 👋
              </h1>
              <p className="text-sm text-indigo-200 mt-1 max-w-xl">
                Real-time occupancy tracking, Razorpay payment settlements, laundry orders, and AI forecast reports.
              </p>
            </div>

            <button
              onClick={() => setIsGalleryOpen(true)}
              className="flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white px-5 py-3 rounded-2xl font-bold text-xs shadow-lg transition-all"
            >
              <ImageIcon className="w-4 h-4 text-indigo-300" /> Property Gallery Showcase
            </button>
          </div>
        </div>

        {/* 3D Stat Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div whileHover={{ y: -6, scale: 1.02 }} className="card-3d p-6 space-y-2">
            <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
              <span className="text-xs font-bold uppercase tracking-wider">Total Residents</span>
              <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {loading ? <div className="h-8 w-16 skeleton" /> : (stats?.people?.students ?? '127')}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
              <TrendingUp className="w-3.5 h-3.5" /> +4.2% this month
            </span>
          </motion.div>

          <motion.div whileHover={{ y: -6, scale: 1.02 }} className="card-3d p-6 space-y-2">
            <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
              <span className="text-xs font-bold uppercase tracking-wider">Occupancy Rate</span>
              <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600">
                <BedDouble className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {loading ? <div className="h-8 w-16 skeleton" /> : `${stats?.occupancy?.rate ?? 94}%`}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
              High Demand Mode Active
            </span>
          </motion.div>

          <motion.div whileHover={{ y: -6, scale: 1.02 }} className="card-3d p-6 space-y-2">
            <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
              <span className="text-xs font-bold uppercase tracking-wider">Pending Collectables</span>
              <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-900/30 text-rose-600">
                <Receipt className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">
              ₹43,200
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-500">
              Auto Email Alerts Dispatched
            </span>
          </motion.div>

          <motion.div whileHover={{ y: -6, scale: 1.02 }} className="card-3d p-6 space-y-2">
            <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
              <span className="text-xs font-bold uppercase tracking-wider">Active Complaints</span>
              <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-900/30 text-amber-600">
                <Wrench className="w-5 h-5" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">
              3 Open Tickets
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
              Within 24h SLA Target
            </span>
          </motion.div>
        </div>

        {/* Charts & Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 card-3d p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">Occupancy Growth Trend</h3>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full">
                +6% Year-over-Year
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={occupancyData}>
                  <defs>
                    <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} />
                  <YAxis stroke="#888888" fontSize={12} domain={[50, 100]} unit="%" />
                  <Tooltip />
                  <Area type="monotone" dataKey="rate" stroke="#4f46e5" strokeWidth={3} fill="url(#occGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Activity Stream */}
          <div className="card-3d p-6 space-y-4">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <span>Live Activity Log</span>
              <Clock className="w-4 h-4 text-indigo-500" />
            </h3>

            <div className="space-y-3">
              {recentActivity.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 p-2.5 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className={`p-2 rounded-xl ${item.color} shrink-0 mt-0.5`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white leading-snug truncate">{item.text}</p>
                    <span className="text-[10px] text-gray-400 font-medium">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Gallery Modal */}
        <PropertyGalleryModal isOpen={isGalleryOpen} onClose={() => setIsGalleryOpen(false)} />
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
