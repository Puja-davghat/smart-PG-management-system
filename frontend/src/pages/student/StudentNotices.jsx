import React, { useState, useEffect } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Megaphone, Bell, Sparkles, Calendar, Info, AlertTriangle } from 'lucide-react';

const StudentNotices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const res = await api.get('/notices');
        setNotices(res.data.data.notices || []);
      } catch (err) {
        toast.error('Failed to load announcements');
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  return (
    <StudentLayout>
      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-3 py-1 rounded-full uppercase tracking-wider">
            Resident Portal Bulletin
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mt-1">
            <Megaphone className="w-8 h-8 text-blue-600" /> Official Notices & Announcements
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Important announcements, maintenance schedules, and building guidelines broadcasted by PG Management
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 rounded-3xl skeleton" />
            ))}
          </div>
        ) : notices.length === 0 ? (
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-xl space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 mx-auto flex items-center justify-center">
              <Bell className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Active Announcements</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              There are currently no new announcements or notices posted by your PG management. Check back later!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <div
                key={notice._id || notice.title}
                className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xl hover:border-blue-500/30 transition-all duration-300 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        notice.priority === 'urgent'
                          ? 'bg-rose-500/20 text-rose-600 border border-rose-500/30'
                          : notice.priority === 'warning'
                          ? 'bg-amber-500/20 text-amber-600 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-600 border border-blue-500/30'
                      }`}
                    >
                      {notice.priority || 'Info'} Notice
                    </span>
                    <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(notice.createdAt || Date.now()).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">{notice.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{notice.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentNotices;
