import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Bell, Plus, Trash2, Megaphone } from 'lucide-react';

const NoticesManagement = () => {
  const [notices, setNotices] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'info',
  });

  const fetchNotices = async () => {
    try {
      const res = await api.get('/notices');
      setNotices(res.data.data.notices || []);
    } catch (err) {
      toast.error('Failed to load announcements');
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    try {
      await api.post('/notices', formData);
      toast.success('Notice published & broadcast live to all residents via Socket.io!');
      setShowAddModal(false);
      fetchNotices();
    } catch (err) {
      toast.error('Failed to publish notice');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notices/${id}`);
      toast.success('Notice removed');
      fetchNotices();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Megaphone className="w-7 h-7 text-indigo-600" /> Notice Board & Announcements
            </h1>
            <p className="text-sm text-gray-500">Post announcements with targeted room delivery & real-time socket push</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium shadow-md transition-all"
          >
            <Plus className="w-5 h-5" /> Post Announcement
          </button>
        </div>

        {/* Notice List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {notices.map((n) => (
            <div key={n._id} className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm space-y-3 relative">
              <div className="flex justify-between items-start">
                <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                  n.priority === 'urgent' ? 'bg-rose-100 text-rose-700' : 'bg-indigo-100 text-indigo-700'
                }`}>
                  {n.priority}
                </span>
                <button onClick={() => handleDelete(n._id)} className="text-gray-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">{n.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">{n.content}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400">
                Posted by {n.createdBy?.name || 'Admin'} on {new Date(n.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 shadow-2xl">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Post New Announcement</h2>
              <form onSubmit={handleCreateNotice} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Notice Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Priority Level</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="urgent">Urgent Alert</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Announcement Content</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Publish Broadcast</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default NoticesManagement;
