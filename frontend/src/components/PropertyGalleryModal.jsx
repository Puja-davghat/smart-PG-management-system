import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn, Image as ImageIcon, Sparkles, Filter } from 'lucide-react';

const PROPERTY_GALLERY_IMAGES = [
  {
    id: 1,
    title: 'Executive Deluxe AC Single Suite',
    category: 'rooms',
    url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
    desc: 'Fully furnished with ergonomic study space, attached bathroom, and balcony view.',
  },
  {
    id: 2,
    title: 'Modern Student Dining & Mess Hall',
    category: 'mess',
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    desc: 'Hygienic buffet dining area serving 4 daily fresh meals prepared by certified chefs.',
  },
  {
    id: 3,
    title: 'Smart PG Building Exterior & Security Gate',
    category: 'exterior',
    url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    desc: '24/7 CCTV surveillance, biometric access gate, and dedicated power backup generator.',
  },
  {
    id: 4,
    title: 'Premium Twin Sharing Bedroom',
    category: 'rooms',
    url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
    desc: 'Spacious double bed layout with individual wardrobes and high-speed Wi-Fi 6 router.',
  },
  {
    id: 5,
    title: 'High-Tech Student Study Lounge & Co-Working',
    category: 'amenities',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    desc: 'Quiet study pods with high-speed fiber broadband, printing station, and charging docks.',
  },
  {
    id: 6,
    title: 'Automated Commercial Laundry Station',
    category: 'amenities',
    url: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=1200&q=80',
    desc: 'Washing machines and steam iron press setup with mobile order tracking status.',
  },
];

const PropertyGalleryModal = ({ isOpen, onClose }) => {
  const [filter, setFilter] = useState('all');
  const [activeImage, setActiveImage] = useState(null);

  if (!isOpen) return null;

  const filteredImages = filter === 'all'
    ? PROPERTY_GALLERY_IMAGES
    : PROPERTY_GALLERY_IMAGES.filter((img) => img.category === filter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col text-white"
      >
        {/* Gallery Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/60">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/30 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> High-Res Interactive Gallery
            </span>
            <h2 className="text-2xl font-extrabold text-white mt-1">Smart PG Living Spaces</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-2xl bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="px-6 py-3 border-b border-slate-800 flex gap-2 overflow-x-auto bg-slate-950">
          {['all', 'rooms', 'mess', 'amenities', 'exterior'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-xl capitalize transition-all whitespace-nowrap ${
                filter === cat
                  ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry Grid */}
        <div className="p-6 overflow-y-auto max-h-[65vh] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 bg-slate-900">
          {filteredImages.map((img) => (
            <motion.div
              layout
              key={img.id}
              onClick={() => setActiveImage(img)}
              className="group relative rounded-2xl overflow-hidden border border-slate-800 shadow-md cursor-pointer aspect-[4/3]"
            >
              <img
                src={img.url}
                alt={img.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-90 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 bg-slate-950/90 px-2 py-0.5 rounded-md w-fit mb-1 border border-teal-500/30">
                  {img.category}
                </span>
                <h4 className="font-bold text-sm leading-tight flex items-center justify-between">
                  {img.title} <ZoomIn className="w-4 h-4 text-blue-400 group-hover:scale-125 transition-transform" />
                </h4>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Lightbox Modal */}
        {activeImage && (
          <div className="fixed inset-0 z-60 bg-black/95 backdrop-blur-xl p-6 flex flex-col items-center justify-center">
            <button
              onClick={() => setActiveImage(null)}
              className="absolute top-6 right-6 p-3 rounded-full bg-slate-800 text-white hover:bg-slate-700"
            >
              <X className="w-6 h-6" />
            </button>
            <img src={activeImage.url} alt={activeImage.title} className="max-h-[75vh] max-w-full rounded-3xl object-contain shadow-2xl mb-4 border border-slate-700" />
            <h3 className="text-xl font-bold text-white">{activeImage.title}</h3>
            <p className="text-sm text-slate-300 max-w-xl text-center mt-1">{activeImage.desc}</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default PropertyGalleryModal;
