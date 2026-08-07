import React, { useState, useEffect } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { UserCheck, Plus, QrCode } from 'lucide-react';

const StudentVisitors = () => {
  const [visitors, setVisitors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ visitorName: '', visitorPhone: '', relation: 'Friend' });

  const fetchVisitors = async () => {
    try {
      const res = await api.get('/visitors');
      setVisitors(res.data.data.visitors || []);
    } catch (_) {}
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  const handleCreatePass = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/visitors/pass', formData);
      toast.success(`Guest Pass Generated! Code: ${res.data.data.visitor.passCode}`);
      setShowModal(false);
      fetchVisitors();
    } catch (_) {
      toast.error('Pass creation failed');
    }
  };

  return (
    <StudentLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-7 h-7 text-indigo-600" /> Digital Visitor Gate Passes
            </h1>
            <p className="text-sm text-gray-500">Pre-approve guests with instant digital gate pass codes</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Pre-Approve Guest
          </button>
        </div>

        {/* Visitors List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visitors.map((v) => (
            <div key={v._id} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-base text-gray-900 dark:text-white">{v.visitorName}</h3>
                  <p className="text-xs text-gray-400">{v.visitorPhone} ({v.relation})</p>
                </div>
                <QrCode className="w-8 h-8 text-indigo-600" />
              </div>

              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl flex justify-between items-center text-xs">
                <span className="text-gray-500">Gate Pass Code:</span>
                <span className="font-mono font-bold text-sm text-indigo-600">{v.passCode}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 shadow-2xl">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Pre-Approve Guest Entry</h2>
              <form onSubmit={handleCreatePass} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Guest Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.visitorName}
                    onChange={(e) => setFormData({ ...formData, visitorName: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Guest Phone Number</label>
                  <input
                    type="text"
                    required
                    value={formData.visitorPhone}
                    onChange={(e) => setFormData({ ...formData, visitorPhone: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium">Generate Pass</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentVisitors;
