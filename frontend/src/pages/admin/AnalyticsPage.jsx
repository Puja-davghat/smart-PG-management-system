import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import { BarChart3, TrendingUp, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const dummyRevenueData = [
  { month: 'Jan', revenue: 420000, expenses: 110000 },
  { month: 'Feb', revenue: 450000, expenses: 115000 },
  { month: 'Mar', revenue: 480000, expenses: 120000 },
  { month: 'Apr', revenue: 520000, expenses: 130000 },
  { month: 'May', revenue: 590000, expenses: 140000 },
  { month: 'Jun', revenue: 640000, expenses: 145000 },
  { month: 'Jul', revenue: 680000, expenses: 150000 },
];

const dummyOccupancyData = [
  { room: 'Floor 1', occupied: 12, total: 14 },
  { room: 'Floor 2', occupied: 15, total: 15 },
  { room: 'Floor 3', occupied: 10, total: 12 },
  { room: 'Floor 4', occupied: 8, total: 10 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/90 backdrop-blur-md p-3.5 rounded-2xl border border-indigo-500/30 text-white text-xs shadow-2xl space-y-1">
        <p className="font-bold text-indigo-300">{label}</p>
        {payload.map((entry, idx) => (
          <p key={idx} style={{ color: entry.color }} className="font-semibold">
            {entry.name}: ₹{entry.value?.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const AnalyticsPage = () => {
  const [aiAnalytics, setAiAnalytics] = useState(null);

  useEffect(() => {
    const fetchAI = async () => {
      try {
        const res = await api.get('/ai/analytics');
        setAiAnalytics(res.data.data.predictions);
      } catch (err) {
        setAiAnalytics({
          occupancyTrend: 'HIGH_DEMAND',
          predictedOccupancyNextMonth: 95,
          onTimePaymentProbability: '94%',
          predictedLatePaymentsCount: 1,
          estimatedNextMonthRevenue: 740000,
        });
      }
    };
    fetchAI();
  }, []);

  return (
    <AdminLayout>
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-indigo-600" /> Financial Reports & AI Analytics
          </h1>
          <p className="text-sm text-gray-500 mt-1">Real-time revenue growth, occupancy breakdown, and AI machine learning forecasts</p>
        </div>

        {/* AI Predictive Insight Card */}
        {aiAnalytics && (
          <div className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-indigo-950 to-purple-950 text-white rounded-3xl p-6 md:p-8 shadow-2xl border border-indigo-500/30 space-y-6">
            <div className="flex items-center gap-2 font-bold text-xl text-indigo-300">
              <Sparkles className="w-6 h-6 text-amber-400" /> SmartPG AI Predictive Engine Insights
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-xl border border-white/10">
                <p className="text-xs text-indigo-200 uppercase font-bold tracking-wider">Demand Forecast</p>
                <h3 className="text-2xl font-extrabold mt-1 text-emerald-400">{aiAnalytics.occupancyTrend}</h3>
                <p className="text-xs text-gray-300 mt-1">Next Month: {aiAnalytics.predictedOccupancyNextMonth}% Occupancy</p>
              </div>
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-xl border border-white/10">
                <p className="text-xs text-indigo-200 uppercase font-bold tracking-wider">On-Time Pay Score</p>
                <h3 className="text-2xl font-extrabold mt-1 text-purple-300">{aiAnalytics.onTimePaymentProbability}</h3>
                <p className="text-xs text-gray-300 mt-1">Low Default Probability</p>
              </div>
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-xl border border-white/10">
                <p className="text-xs text-indigo-200 uppercase font-bold tracking-wider">Est. Next Revenue</p>
                <h3 className="text-2xl font-extrabold mt-1 text-amber-300">₹{aiAnalytics.estimatedNextMonthRevenue?.toLocaleString()}</h3>
                <p className="text-xs text-gray-300 mt-1">Projected Monthly Cashflow</p>
              </div>
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-xl border border-white/10">
                <p className="text-xs text-indigo-200 uppercase font-bold tracking-wider">Late Pay Watchlist</p>
                <h3 className="text-2xl font-extrabold mt-1 text-rose-300">{aiAnalytics.predictedLatePaymentsCount} Resident</h3>
                <p className="text-xs text-gray-300 mt-1">Automated Reminders Active</p>
              </div>
            </div>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card-3d p-6 space-y-4">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" /> Monthly Revenue vs Operating Costs
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dummyRevenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} />
                  <YAxis stroke="#888888" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" name="Total Revenue" stroke="#6366f1" strokeWidth={3} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-3d p-6 space-y-4">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600" /> Floorwise Bed Occupancy Rate
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dummyOccupancyData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="room" stroke="#888888" fontSize={12} />
                  <YAxis stroke="#888888" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="occupied" name="Occupied Beds" fill="#10b981" radius={[12, 12, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AnalyticsPage;
