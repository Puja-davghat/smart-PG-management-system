import React, { useState, useEffect } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import { Package, CheckCircle2 } from 'lucide-react';

const StudentParcels = () => {
  const [parcels, setParcels] = useState([]);

  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const res = await api.get('/parcels');
        setParcels(res.data.data.parcels || []);
      } catch (_) {}
    };
    fetchParcels();
  }, []);

  return (
    <StudentLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Package className="w-7 h-7 text-indigo-600" /> Incoming Parcels & Courier Logs
          </h1>
          <p className="text-sm text-gray-500">Real-time alerts when security desk receives your packages</p>
        </div>

        <div className="space-y-4">
          {parcels.map((p) => (
            <div key={p._id} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-base text-gray-900 dark:text-white">{p.carrier} Courier</h3>
                <p className="text-xs text-gray-400">AWB: {p.trackingNumber || 'N/A'} • Arrived at {new Date(p.receivedAt).toLocaleTimeString()}</p>
              </div>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                p.status === 'collected' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {p.status === 'collected' ? 'Collected' : 'Ready at Desk'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentParcels;
