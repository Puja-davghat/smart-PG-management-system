import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Users, UserPlus, CheckCircle, FileText, ShieldCheck, Search, Activity, Clock, Zap, DollarSign } from 'lucide-react';

const TenantsManagement = () => {
  const [tenantActivity, setTenantActivity] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchData = async () => {
    try {
      const [resActivity, resBookings] = await Promise.all([
        api.get('/payments/tenant-activity'),
        api.get('/bookings'),
      ]);
      setTenantActivity(resActivity.data.data.activityData || []);
      setBookings(resBookings.data.data.bookings || []);
    } catch (err) {
      toast.error('Failed to load tenants data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredActivity = tenantActivity.filter((t) =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-7 h-7 text-indigo-600" /> Tenant Management & Dues Panel
            </h1>
            <p className="text-sm text-gray-500">Live resident activity, login tracking, utility bills & rent payment statuses</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search tenant name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
          />
        </div>

        {/* ─── Tenant Activity & Dues Panel (Single Glance-able Table) ─── */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm space-y-2 p-4">
          <div className="flex items-center gap-2 font-bold text-sm text-gray-900 dark:text-white px-2 py-1">
            <Activity className="w-4 h-4 text-indigo-600" /> Resident Dues & Activity Log
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 font-semibold border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Assigned Room</th>
                  <th className="p-3">Last Login Time</th>
                  <th className="p-3">Utility / Elec. Bill</th>
                  <th className="p-3">Rent Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredActivity.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-gray-400">No registered students found</td>
                  </tr>
                ) : (
                  filteredActivity.map((t) => (
                    <tr key={t._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                      <td className="p-3 font-semibold text-gray-900 dark:text-white">
                        <div>{t.name}</div>
                        <div className="text-[10px] text-gray-400">{t.email}</div>
                      </td>
                      <td className="p-3 text-gray-700 dark:text-gray-300 font-medium">
                        Room #{t.roomNumber} (Bed {t.bedNumber})
                      </td>
                      <td className="p-3 text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-indigo-500" />
                          {t.lastLoginAt ? new Date(t.lastLoginAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'Never logged in'}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          t.utilityBillStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          <Zap className="w-3 h-3" /> {t.utilityBillStatus?.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          t.rentPaymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : t.rentPaymentStatus === 'overdue'
                            ? 'bg-rose-100 text-rose-700 animate-pulse'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          <DollarSign className="w-3 h-3" /> {t.rentPaymentStatus?.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default TenantsManagement;
