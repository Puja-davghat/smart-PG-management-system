import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Users, CreditCard, TrendingUp, Activity, CheckCircle, XCircle } from 'lucide-react';
import SuperAdminLayout from '../../layouts/SuperAdminLayout';
import { StatCard } from '../../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { RoleBadge, StatusBadge } from '../../components/ui/Badge';

const monthlySignups = [
  { month: 'Aug', signups: 8 },
  { month: 'Sep', signups: 14 },
  { month: 'Oct', signups: 11 },
  { month: 'Nov', signups: 18 },
  { month: 'Dec', signups: 16 },
  { month: 'Jan', signups: 23 },
];

const recentPGs = [
  { name: 'Sharma PG', city: 'Bangalore', plan: 'pro', status: 'active', students: 45, joined: '2 days ago' },
  { name: 'Green Hostel', city: 'Pune', plan: 'basic', status: 'trial', students: 12, joined: '5 days ago' },
  { name: 'Royal Stays', city: 'Hyderabad', plan: 'enterprise', status: 'active', students: 120, joined: '1 week ago' },
  { name: 'Campus Nest', city: 'Chennai', plan: 'trial', status: 'trial', students: 8, joined: '2 weeks ago' },
];

const SuperAdminDashboard = () => {
  return (
    <SuperAdminLayout>
      <div className="page-container">
        <div className="mb-8">
          <h1 className="page-title">Super Admin Console</h1>
          <p className="page-subtitle">Platform-wide metrics and tenant management</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Properties" value="52" icon={<Building2 className="w-6 h-6" />} iconBg="bg-primary-100 dark:bg-primary-900/30" iconColor="text-primary-600" change={12} />
          <StatCard title="Total Students" value="3,847" icon={<Users className="w-6 h-6" />} iconBg="bg-accent-100 dark:bg-accent-900/30" iconColor="text-accent-600" change={8.4} />
          <StatCard title="MRR" value="₹1.02L" icon={<CreditCard className="w-6 h-6" />} iconBg="bg-cta-100 dark:bg-cta-900/20" iconColor="text-cta-600" change={15.2} />
          <StatCard title="Active Subs" value="38" icon={<Activity className="w-6 h-6" />} iconBg="bg-success-50 dark:bg-success-900/20" iconColor="text-success-700" change={6} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* New signups chart */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="section-title mb-0">New PG Signups</h2>
              <span className="badge-success badge">+43% this quarter</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlySignups}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.08)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1a1830', border: '1px solid #2d2b50', borderRadius: '12px', color: '#fff', fontSize: '13px' }} />
                <Bar dataKey="signups" fill="#4f46e5" radius={[6, 6, 0, 0]} name="New PGs" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Plan distribution */}
          <div className="card">
            <h2 className="section-title">Plan Distribution</h2>
            <div className="space-y-4 mt-2">
              {[
                { plan: 'Enterprise', count: 5, pct: 10, color: 'bg-danger-500' },
                { plan: 'Pro', count: 22, pct: 42, color: 'bg-primary-600' },
                { plan: 'Basic', count: 11, pct: 21, color: 'bg-accent-500' },
                { plan: 'Trial', count: 14, pct: 27, color: 'bg-gray-300 dark:bg-white/20' },
              ].map((p) => (
                <div key={p.plan}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-primary-950 dark:text-white">{p.plan}</span>
                    <span className="text-gray-400">{p.count} ({p.pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${p.pct}%` }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className={`h-full rounded-full ${p.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent PGs table */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title mb-0">Recent Properties</h2>
            <button className="btn btn-secondary btn-sm">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-primary-100 dark:border-white/5">
                  {['Property', 'City', 'Students', 'Plan', 'Status', 'Joined'].map((h) => (
                    <th key={h} className="text-left pb-3 pr-4 font-semibold text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider last:pr-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-50 dark:divide-white/3">
                {recentPGs.map((pg, i) => (
                  <motion.tr
                    key={pg.name}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.07 }}
                    className="hover:bg-primary-50/50 dark:hover:bg-white/3 transition-colors"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center">
                          <Building2 className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium text-primary-950 dark:text-white">{pg.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-gray-500 dark:text-gray-400">{pg.city}</td>
                    <td className="py-3.5 pr-4">
                      <span className="font-semibold text-primary-950 dark:text-white">{pg.students}</span>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className={`badge ${pg.plan === 'enterprise' ? 'badge-danger' : pg.plan === 'pro' ? 'badge-primary' : pg.plan === 'basic' ? 'badge-accent' : 'badge-gray'} capitalize`}>
                        {pg.plan}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4"><StatusBadge status={pg.status} /></td>
                    <td className="py-3.5 text-gray-400 text-xs">{pg.joined}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
};

export default SuperAdminDashboard;
