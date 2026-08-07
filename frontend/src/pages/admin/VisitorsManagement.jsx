import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import io from 'socket.io-client';
import toast from 'react-hot-toast';
import { UserCheck, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';

const VisitorsManagement = () => {
  const [visitors, setVisitors] = useState([]);
  const [sosAlerts, setSosAlerts] = useState([]);

  const fetchVisitors = async () => {
    try {
      const res = await api.get('/visitors');
      setVisitors(res.data.data.visitors || []);
    } catch (err) {
      toast.error('Failed to load visitors log');
    }
  };

  useEffect(() => {
    fetchVisitors();

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    socket.emit('join:property', 'all');

    socket.on('sos:alert', (data) => {
      toast.error(`🚨 EMERGENCY SOS TRIGGERED BY STUDENT ${data.studentName} (Room ${data.roomNumber})!`, { duration: 10000 });
      setSosAlerts((prev) => [data, ...prev]);
    });

    return () => socket.disconnect();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/visitors/${id}/status`, { status });
      toast.success('Visitor pass updated');
      fetchVisitors();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-7 h-7 text-indigo-600" /> Visitor & Security Management
          </h1>
          <p className="text-sm text-gray-500">Digital visitor gate register & real-time SOS Emergency Monitoring</p>
        </div>

        {/* SOS Alert Banner */}
        {sosAlerts.length > 0 && (
          <div className="bg-rose-500 text-white p-4 rounded-2xl shadow-lg space-y-2 animate-bounce">
            <div className="flex items-center gap-2 font-bold text-lg">
              <ShieldAlert className="w-6 h-6" /> ACTIVE EMERGENCY SOS ALERTS ({sosAlerts.length})
            </div>
            {sosAlerts.map((alert, idx) => (
              <div key={idx} className="bg-rose-600/80 p-3 rounded-xl text-sm flex justify-between items-center">
                <span>Student: <strong>{alert.studentName}</strong> (Room #{alert.roomNumber}) — Phone: {alert.phone}</span>
                <span className="text-xs bg-black/30 px-2.5 py-1 rounded-full">{new Date(alert.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        )}

        {/* Visitors Register Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 font-semibold border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="p-4">Visitor / Phone</th>
                <th className="p-4">Resident Host</th>
                <th className="p-4">Pass Code</th>
                <th className="p-4">Expected Date</th>
                <th className="p-4">Gate Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {visitors.map((v) => (
                <tr key={v._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                  <td className="p-4 font-medium text-gray-900 dark:text-white">
                    <div>{v.visitorName}</div>
                    <div className="text-xs text-gray-400">{v.visitorPhone} ({v.relation})</div>
                  </td>
                  <td className="p-4 text-gray-700 dark:text-gray-300">
                    {v.studentId?.name || 'Resident'}
                  </td>
                  <td className="p-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {v.passCode}
                  </td>
                  <td className="p-4 text-gray-500">
                    {new Date(v.expectedDate).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <span className="capitalize text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30">
                      {v.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {v.status === 'approved' && (
                      <button
                        onClick={() => handleUpdateStatus(v._id, 'checked_in')}
                        className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        Check-In
                      </button>
                    )}
                    {v.status === 'checked_in' && (
                      <button
                        onClick={() => handleUpdateStatus(v._id, 'checked_out')}
                        className="text-xs bg-gray-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        Check-Out
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default VisitorsManagement;
