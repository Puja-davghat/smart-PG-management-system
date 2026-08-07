import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Wrench, Clock, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';

const ComplaintsManagement = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data.data.complaints || []);
    } catch (err) {
      toast.error('Failed to load complaint tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/complaints/${id}`, { status });
      toast.success(`Complaint status updated to ${status}`);
      fetchComplaints();
    } catch (err) {
      toast.error('Failed to update complaint status');
    }
  };

  const filtered = complaints.filter((c) => filter === 'all' || c.status === filter);

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Wrench className="w-7 h-7 text-indigo-600" /> Complaint Management & SLA Tracker
          </h1>
          <p className="text-sm text-gray-500">Auto-assign tickets, monitor 24h SLA deadlines, and staff resolution times</p>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
          {['all', 'open', 'in_progress', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl capitalize transition-all ${
                filter === st
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Complaints Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c) => (
            <div key={c._id} className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-900/30">
                  {c.category}
                </span>
                <span className="text-xs text-gray-400">
                  SLA: 24h
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-gray-900 dark:text-white">{c.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{c.description}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-xs">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {c.studentId?.name} (Room #{c.studentId?.roomNumber || 'N/A'})
                </span>

                <select
                  value={c.status}
                  onChange={(e) => handleUpdateStatus(c._id, e.target.value)}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs font-medium"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ComplaintsManagement;
