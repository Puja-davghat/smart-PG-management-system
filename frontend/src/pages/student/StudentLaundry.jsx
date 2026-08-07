import React, { useState, useEffect } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Shirt, Plus, Clock, CheckCircle2 } from 'lucide-react';

const StudentLaundry = () => {
  const [requests, setRequests] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ clothCount: 5, serviceType: 'wash_and_iron', specialInstructions: '' });

  const fetchLaundry = async () => {
    try {
      const res = await api.get('/laundry');
      setRequests(res.data.data.requests || []);
    } catch (_) {}
  };

  useEffect(() => {
    fetchLaundry();
  }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/laundry', formData);
      toast.success('Laundry pickup request submitted!');
      setShowModal(false);
      fetchLaundry();
    } catch (_) {
      toast.error('Failed to submit request');
    }
  };

  return (
    <StudentLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Shirt className="w-7 h-7 text-indigo-600" /> Laundry Pickup Service
            </h1>
            <p className="text-sm text-gray-500">Request clothes wash & iron with real-time status tracker</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Request Pickup
          </button>
        </div>

        {/* Request Tracker List */}
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r._id} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm text-gray-900 dark:text-white">{r.clothCount} Clothes ({r.serviceType?.replace(/_/g, ' ')})</span>
                <span className="text-xs font-semibold capitalize bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 px-3 py-1 rounded-full">
                  Status: {r.status}
                </span>
              </div>
              <p className="text-xs text-gray-400">Requested on: {new Date(r.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 shadow-2xl">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Request Laundry Pickup</h2>
              <form onSubmit={handleRequest} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Number of Clothes</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.clothCount}
                    onChange={(e) => setFormData({ ...formData, clothCount: parseInt(e.target.value) })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Service Type</label>
                  <select
                    value={formData.serviceType}
                    onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  >
                    <option value="wash_and_iron">Wash & Iron</option>
                    <option value="wash_and_fold">Wash & Fold</option>
                    <option value="dry_clean">Dry Clean</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium">Submit Request</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentLaundry;
