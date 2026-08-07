import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bed, CheckCircle2, XCircle, Wifi, Shield, Tv, Sparkles, Box, Info } from 'lucide-react';

const StudentRoom3DViewer = ({ room }) => {
  const [selectedBed, setSelectedBed] = useState(room?.beds?.[0] || null);

  const roomBeds = room?.beds || [
    { bedNumber: '101-A', isOccupied: false, monthlyRent: 8000 },
    { bedNumber: '101-B', isOccupied: true, monthlyRent: 8000, tenantName: 'Rahul Sharma' },
  ];

  return (
    <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl rounded-3xl border border-gray-200/80 dark:border-gray-800 p-6 md:p-8 shadow-xl space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 w-fit">
            <Box className="w-3.5 h-3.5" /> 3D Room & Bed Layout Visualizer
          </span>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
            Room #{room?.roomNumber || '101'} — {room?.roomType?.toUpperCase() || 'DOUBLE SHARING'}
          </h2>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 rounded-2xl border border-emerald-200 dark:border-emerald-800">
          <Sparkles className="w-4 h-4" /> Rent: ₹{room?.rentPerMonth?.toLocaleString() || '8,000'}/month
        </div>
      </div>

      {/* 3D Isometric Room Perspective Box */}
      <div className="relative rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-slate-950 p-6 md:p-8 shadow-2xl text-white">
        {/* High-res interior background */}
        <img
          src="https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80"
          alt="Room Interior"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />

        <div className="relative z-10 space-y-6">
          <div className="flex justify-between items-center text-xs text-indigo-300 font-semibold uppercase tracking-wider">
            <span>3D Interactive Bed Spatial Grid</span>
            <span>Floor #{room?.floor || 1} • South Facing Balcony</span>
          </div>

          {/* Bed Cards Grid with 3D Depth */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roomBeds.map((bed, idx) => {
              const isSelected = selectedBed?.bedNumber === bed.bedNumber;
              return (
                <motion.div
                  key={bed.bedNumber}
                  whileHover={{ scale: 1.04, rotateX: 3, rotateY: -3 }}
                  onClick={() => setSelectedBed(bed)}
                  className={`relative p-5 rounded-2xl border cursor-pointer backdrop-blur-xl transition-all duration-300 ${
                    isSelected
                      ? 'bg-gradient-to-br from-indigo-600/90 to-purple-600/90 border-indigo-400 shadow-2xl shadow-indigo-500/40 ring-2 ring-indigo-400'
                      : bed.isOccupied
                      ? 'bg-rose-950/40 border-rose-900/60 text-rose-200'
                      : 'bg-emerald-950/40 border-emerald-900/60 text-emerald-200'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-white/10">
                        <Bed className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-base">Bed {bed.bedNumber}</h4>
                        <span className="text-[10px] opacity-80 uppercase tracking-wider">Position #{idx + 1}</span>
                      </div>
                    </div>
                    {bed.isOccupied ? (
                      <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-[10px] font-bold text-rose-300 flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Occupied
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Available
                      </span>
                    )}
                  </div>

                  <p className="text-xs opacity-90 font-medium">
                    {bed.isOccupied ? `Occupant: ${bed.tenantName || 'Resident Student'}` : 'Ready for Instant Booking & Check-In'}
                  </p>
                  <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center text-xs font-bold">
                    <span>Rent Rate:</span>
                    <span>₹{bed.monthlyRent?.toLocaleString() || '8,000'}/mo</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Room Facilities Badges */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Included Room Facilities</span>
            <div className="flex flex-wrap gap-2">
              {['Split AC', 'Hi-Speed WiFi 6', 'Attached Bathroom', 'Geyser', 'Study Desk', 'Individual Wardrobe'].map((facility) => (
                <span key={facility} className="px-3 py-1 rounded-xl bg-white/10 text-xs font-semibold text-gray-200 border border-white/10 flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-indigo-400" /> {facility}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentRoom3DViewer;
