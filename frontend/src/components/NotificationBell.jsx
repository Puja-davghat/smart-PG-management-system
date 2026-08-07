import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import io from 'socket.io-client';
import toast from 'react-hot-toast';
import { Bell, Check, Sparkles } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const NotificationBell = () => {
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch (_) {}
  };

  useEffect(() => {
    fetchNotifications();

    if (user?._id) {
      const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
      socket.emit('join:user', user._id);

      socket.on('notification:new', (notif) => {
        toast(notif.title, { icon: '🔔', duration: 5000 });
        setNotifications((prev) => [notif, ...prev]);
        setUnreadCount((prev) => prev + 1);
      });

      return () => socket.disconnect();
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (_) {}
  };

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (_) {}
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 relative transition-all"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-indigo-600" /> Notifications ({unreadCount} new)
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700 text-xs">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-400">No notifications yet</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  onClick={() => handleMarkRead(n._id)}
                  className={`p-3.5 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer flex justify-between items-start gap-2 ${
                    !n.isRead ? 'bg-indigo-50/40 dark:bg-indigo-900/10' : ''
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">{n.title}</p>
                    <p className="text-gray-500 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-gray-400">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
