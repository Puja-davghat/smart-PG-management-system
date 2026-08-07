import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Package, Plus, CheckCircle2 } from 'lucide-react';

const ParcelsManagement = () => {
  const [parcels, setParcels] = useState([]);
  const [students, setStudents] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    studentId: '',
    carrier: 'Amazon',
    trackingNumber: '',
  });

  const fetchData = async () => {
    try {
      const [resP, resB] = await Promise.all([
        api.get('/parcels'),
        api.get('/bookings'),
      ]);
      setParcels(resP.data.data.parcels || []);
      setStudents((resB.data.data.bookings || []).map((b) => b.studentId).filter(Boolean));
    } catch (err) {
      toast.error('Failed to load parcels');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogParcel = async (e) => {
    e.preventDefault();
    try {
      await api.post('/parcels', formData);
      toast.success('Parcel logged & student auto-notified via push!');
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to log parcel');
    }
  };

  const handleMarkCollected = async (id) => {
    try {
      await api.patch(`/parcels/${id}/collected`);
      toast.success('Parcel marked as collected');
      fetchData();
    } catch (err) {
      toast.error('Error updating parcel status');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Package className="w-7 h-7 text-indigo-600" /> Parcel & Courier Management
            </h1>
            <p className="text-sm text-gray-500">Staff logs incoming courier → instant student push notification</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium shadow-md transition-all"
          >
            <Plus className="w-5 h-5" /> Log Incoming Parcel
          </button>
        </div>

        {/* Parcels Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 font-semibold border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="p-4">Student / Room</th>
                <th className="p-4">Courier Carrier</th>
                <th className="p-4">Tracking AWB</th>
                <th className="p-4">Logged At</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {parcels.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                  <td className="p-4 font-medium text-gray-900 dark:text-white">
                    {p.studentId?.name} (Room #{p.studentId?.roomNumber || 'N/A'})
                  </td>
                  <td className="p-4 font-semibold text-indigo-600 dark:text-indigo-400">{p.carrier}</td>
                  <td className="p-4 text-gray-500 font-mono text-xs">{p.trackingNumber || 'N/A'}</td>
                  <td className="p-4 text-gray-500">{new Date(p.receivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="p-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                      p.status === 'collected' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {p.status !== 'collected' && (
                      <button
                        onClick={() => handleMarkCollected(p._id)}
                        className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        Handover
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal: Log Parcel */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 shadow-2xl">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Log Incoming Courier</h2>
              <form onSubmit={handleLogParcel} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Recipient Student</label>
                  <select
                    required
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  >
                    <option value="">Select student...</option>
                    {students.map((st) => (
                      <option key={st._id} value={st._id}>{st.name} (Room #{st.roomNumber})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Carrier</label>
                  <input
                    type="text"
                    required
                    value={formData.carrier}
                    onChange={(e) => setFormData({ ...formData, carrier: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                    placeholder="Amazon, Flipkart, BlueDart..."
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Tracking Number / AWB</label>
                  <input
                    type="text"
                    value={formData.trackingNumber}
                    onChange={(e) => setFormData({ ...formData, trackingNumber: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Notify Student</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ParcelsManagement;
