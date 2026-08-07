import React, { useState, useEffect } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import useAuthStore from '../../store/useAuthStore';
import { BedDouble, Image as ImageIcon, Sparkles } from 'lucide-react';
import StudentRoom3DViewer from '../../components/StudentRoom3DViewer';
import PropertyGalleryModal from '../../components/PropertyGalleryModal';

const StudentRoom = () => {
  const { user } = useAuthStore();
  const [booking, setBooking] = useState(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await api.get('/bookings');
        if (res.data.data.bookings?.length > 0) {
          setBooking(res.data.data.bookings[0]);
        }
      } catch (_) {}
    };
    fetchRoom();
  }, []);

  return (
    <StudentLayout>
      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <BedDouble className="w-8 h-8 text-indigo-600" /> My Allocated Room & 3D Layout
            </h1>
            <p className="text-sm text-gray-500">Interactive 3D spatial layout, bed assignment, and high-res property photo showcase</p>
          </div>
          <button
            onClick={() => setIsGalleryOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-3 rounded-2xl font-bold text-xs shadow-lg shadow-indigo-500/25 hover:scale-[1.02] transition-all"
          >
            <ImageIcon className="w-4 h-4" /> Explore Property Gallery
          </button>
        </div>

        {/* 3D Room Viewer */}
        <StudentRoom3DViewer
          room={{
            roomNumber: booking?.roomId?.roomNumber || user?.roomNumber || '101',
            floor: 1,
            roomType: 'double',
            rentPerMonth: booking?.monthlyRent || 8000,
            beds: [
              { bedNumber: `${booking?.roomId?.roomNumber || '101'}-A`, isOccupied: true, monthlyRent: booking?.monthlyRent || 8000, tenantName: user?.name },
              { bedNumber: `${booking?.roomId?.roomNumber || '101'}-B`, isOccupied: false, monthlyRent: booking?.monthlyRent || 8000 },
            ],
          }}
        />

        {/* High-Res Property Gallery Modal */}
        <PropertyGalleryModal isOpen={isGalleryOpen} onClose={() => setIsGalleryOpen(false)} />
      </div>
    </StudentLayout>
  );
};

export default StudentRoom;
