import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Shirt, Clock, CheckCircle2, RefreshCw } from 'lucide-react';

const statuses = ['pending', 'received', 'washing', 'ready', 'delivered'];

const LaundryManagement = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/laundry');
      setRequests(res.data.data.requests || []);
    } catch (err) {
      toast.error('Failed to load laundry requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/laundry/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchRequests();
    } catch (err) {
      toast.error('Failed to update laundry status');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Shirt className="w-7 h-7 text-indigo-600" /> Laundry Workflow Pipeline
          </h1>
          <p className="text-sm text-gray-500">Track pickup requests, washing process, and delivery updates</p>
        </div>

        {/* Pipeline Board */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {statuses.map((st) => {
            const list = requests.filter((r) => r.status === st);
            return (
              <div key={st} className="bg-gray-50 dark:bg-gray-800/60 p-4 rounded-2xl border border-gray-200 dark:border-gray-700 min-h-[400px]">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-gray-700 dark:text-gray-300 capitalize">{st.replace('_', ' ')}</h4>
                  <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs px-2 py-0.5 rounded-full font-semibold">
                    {list.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {list.map((item) => (
                    <div key={item._id} className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-2">
                      <div className="font-semibold text-sm text-gray-900 dark:text-white">
                        {item.studentId?.name || 'Student'}
                      </div>
                      <div className="text-xs text-gray-500 flex justify-between">
                        <span>{item.clothCount} Clothes</span>
                        <span className="capitalize">{item.serviceType?.replace(/_/g, ' ')}</span>
                      </div>

                      <select
                        value={item.status}
                        onChange={(e) => handleUpdateStatus(item._id, e.target.value)}
                        className="w-full text-xs p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{s.replace('_', ' ')}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
};

export default LaundryManagement;
