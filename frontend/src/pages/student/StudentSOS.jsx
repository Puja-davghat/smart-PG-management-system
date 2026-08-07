import React, { useState } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

const StudentSOS = () => {
  const [loading, setLoading] = useState(false);
  const [triggered, setTriggered] = useState(false);

  const handleTriggerSOS = async () => {
    if (!window.confirm('⚠️ CONFIRM EMERGENCY SOS? This will immediately broadcast an urgent emergency alert to the Warden, Security Desk, and PG Owner!')) {
      return;
    }

    try {
      setLoading(true);
      await api.post('/visitors/sos', { location: 'Student Room Premises', notes: 'Immediate help requested' });
      setTriggered(true);
      toast.error('🚨 EMERGENCY SOS BROADCASTED TO WARDEN & SECURITY IMMEDIATELY!', { duration: 10000 });
    } catch (_) {
      toast.error('SOS dispatch failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <div className="p-4 md:p-6 max-w-xl mx-auto space-y-6 text-center">
        <div className="space-y-2">
          <div className="inline-flex p-3 bg-rose-100 dark:bg-rose-900/30 rounded-2xl text-rose-600">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Emergency SOS Panic Button</h1>
          <p className="text-sm text-gray-500">Pressing this button dispatches an instant real-time audio alert to campus security & warden</p>
        </div>

        <div className="py-8 flex justify-center">
          <button
            onClick={handleTriggerSOS}
            disabled={loading}
            className={`w-48 h-48 rounded-full bg-gradient-to-tr from-rose-600 to-red-500 text-white font-black text-2xl shadow-2xl flex flex-col items-center justify-center gap-2 transform active:scale-95 transition-all border-8 border-rose-200 dark:border-rose-900 ${
              triggered ? 'animate-ping' : 'animate-pulse'
            }`}
          >
            <AlertTriangle className="w-12 h-12" />
            <span>EMERGENCY</span>
            <span className="text-xs tracking-widest font-semibold">PRESS FOR HELP</span>
          </button>
        </div>

        {triggered && (
          <div className="p-4 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 rounded-2xl text-sm font-semibold border border-rose-200">
            🚨 Alert Dispatched! Warden and Security Guard have been notified via Socket real-time stream.
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentSOS;
