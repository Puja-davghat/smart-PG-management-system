import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const bgImages = [
  {
    url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1920&q=80',
    title: 'Executive Deluxe AC Student Suite',
  },
  {
    url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1920&q=80',
    title: 'Modern Resident Mess & Dining Hall',
  },
  {
    url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1920&q=80',
    title: 'Smart PG Building Exterior & Security Gate',
  },
  {
    url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1920&q=80',
    title: 'Premium Twin Sharing Student Bedroom',
  },
  {
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80',
    title: 'High-Tech Student Study Lounge & Workstation',
  },
];

const BackgroundImageSlider = ({ overlayOpacity = 'bg-slate-950/80', children }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % bgImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-white">
      {/* Background Image Carousel Container */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.img
            key={bgImages[currentIndex].url}
            src={bgImages[currentIndex].url}
            alt={bgImages[currentIndex].title}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 0.35, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="w-full h-full object-cover object-center"
          />
        </AnimatePresence>
        {/* Subtle Dark Overlay Gradient for maximum contrast */}
        <div className={`absolute inset-0 ${overlayOpacity} backdrop-blur-[2px] bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/60`} />
      </div>

      {/* Content Viewport */}
      <div className="relative z-10 w-full min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default BackgroundImageSlider;
