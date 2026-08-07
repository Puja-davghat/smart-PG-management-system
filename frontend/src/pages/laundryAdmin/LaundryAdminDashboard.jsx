import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import io from 'socket.io-client';
import toast from 'react-hot-toast';
import { Shirt, CheckCircle, Clock, Truck, Layers, LogOut } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

const LaundryAdminDashboard = () => {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrdersCount: 0, activeWashingCount: 0, deliveredCount: 0 });
  const [loading, setLoading] = useState(true);

  const fetchOrdersAndStats = async () => {
    try {
      const [resOrders, resStats] = await Promise.all([
        api.get('/laundry'),
        api.get('/laundry/stats'),
      ]);
      setOrders(resOrders.data.data.requests || []);
      setStats(resStats.data.data || { totalOrdersCount: 0, activeWashingCount: 0, deliveredCount: 0 });
    } catch (err) {
      toast.error('Failed to load laundry desk orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersAndStats();

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');

    socket.on('laundry:new', (newOrder) => {
      toast.success('🧺 New Laundry Order Received!', { duration: 4000 });
      fetchOrdersAndStats();
    });

    return () => socket.disconnect();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/laundry/${orderId}/status`, { status: newStatus });
      toast.success(`Order stage updated to ${newStatus.replace('_', ' ')}!`);
      fetchOrdersAndStats();
    } catch (err) {
      toast.error('Failed to update order status');
    }
  };

  const handleLogout = () => {
    clearAuth();
    toast.success('Logged out from Laundry Desk');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-dark p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
            Laundry Admin Portal
          </span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-1 flex items-center gap-2">
            <Shirt className="w-7 h-7 text-indigo-600" /> Laundry Orders & Workflow Pipeline
          </h1>
          <p className="text-xs text-gray-400">Welcome, {user?.name || 'Laundry Desk Admin'} ({user?.email})</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
        >
          <LogOut className="w-4 h-4" /> Log out
        </button>
      </div>

      {/* Running Order Counter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Orders Placed So Far</p>
          <h3 className="text-3xl font-extrabold text-indigo-600 mt-2">{stats.totalOrdersCount}</h3>
          <p className="text-xs text-gray-400 mt-1">Running order counter across all residents</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Washing Pipeline</p>
          <h3 className="text-3xl font-extrabold text-amber-500 mt-2">{stats.activeWashingCount}</h3>
          <p className="text-xs text-gray-400 mt-1">Currently in pickup requested / washing stage</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Delivered Orders</p>
          <h3 className="text-3xl font-extrabold text-emerald-600 mt-2">{stats.deliveredCount}</h3>
          <p className="text-xs text-gray-400 mt-1">Completed & delivered back to resident rooms</p>
        </div>
      </div>

      {/* Laundry Orders Directory */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600" /> Resident Laundry Orders Log
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 font-semibold border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="p-4">Resident</th>
                <th className="p-4">Room & Bed</th>
                <th className="p-4">Clothes Count</th>
                <th className="p-4">Service Type</th>
                <th className="p-4">Requested Date</th>
                <th className="p-4">Current Order Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-400">No laundry orders placed yet</td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">
                      <div>{o.studentId?.name || 'Resident'}</div>
                      <div className="text-[10px] text-gray-400">{o.studentId?.email}</div>
                    </td>
                    <td className="p-4 font-medium text-gray-700 dark:text-gray-300">
                      Room #{o.studentId?.roomNumber || '101'}
                    </td>
                    <td className="p-4 font-bold text-indigo-600">{o.clothCount} Clothes</td>
                    <td className="p-4 capitalize font-medium text-gray-700 dark:text-gray-300">
                      <span className="bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-full text-[10px] font-semibold">
                        {o.serviceType?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500">
                      {new Date(o.pickupDate || o.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="p-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o._id, e.target.value)}
                        className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                          o.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : o.status === 'washing'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                            : 'bg-amber-50 text-amber-700 border-amber-300'
                        }`}
                      >
                        <option value="pickup_requested">📦 Pickup Requested</option>
                        <option value="washing">🧺 Washing in Progress</option>
                        <option value="delivered">✅ Delivered to Resident</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LaundryAdminDashboard;
