import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2, User, Mail, Lock, Phone, Camera, ShieldCheck, ArrowRight, Sparkles, CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { authAPI } from '../api/auth';
import useAuthStore from '../store/useAuthStore';

const Register = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);
  const [facePhoto, setFacePhoto] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    aadhaarUrl: '',
    panUrl: '',
  });

  const [errors, setErrors] = useState({});

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast.error('Unable to access webcam. Please allow camera permissions.');
      setIsCameraActive(false);
    }
  };

  const captureFacePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 300;
      canvas.height = video.videoHeight || 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoDataUrl = canvas.toDataURL('image/jpeg');
      setFacePhoto(photoDataUrl);

      if (video.srcObject) {
        video.srcObject.getTracks().forEach((track) => track.stop());
      }
      setIsCameraActive(false);
      toast.success('Live Face Snapshot Captured!');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};

    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email) errs.email = 'Email is required';
    if (!form.password || form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';

    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email.toLowerCase(),
        phone: form.phone,
        password: form.password,
        role: 'student',
        facePhotoUrl: facePhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        aadhaarUrl: form.aadhaarUrl || 'https://example.com/aadhaar.pdf',
        panUrl: form.panUrl || 'https://example.com/pan.pdf',
      };

      const res = await authAPI.register(payload);
      const { user, accessToken } = res.data.data;

      setAuth(user, accessToken);
      toast.success('Student Account Created! Welcome to Smart PG 🎉');
      navigate('/student', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please check your credentials.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-600/15 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/90 backdrop-blur-2xl shadow-2xl relative z-10"
      >
        {/* Left Visual Banner — Deep Navy & Slate Blue */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-8 md:p-10 flex flex-col justify-between text-white border-r border-slate-800/80 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <div className="relative z-10">
            <Link to="/" className="flex items-center gap-3 font-extrabold text-xl mb-8">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center shadow-lg shadow-blue-600/30">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-white">SmartPG Living</span>
            </Link>

            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/30 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" /> 1 Email = 1 Resident Account
              </span>
              <h2 className="text-3xl font-extrabold leading-tight text-white">
                Digital Student Onboarding & Live Face KYC
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Streamlined resident registration with instant bed allocation, Razorpay payments, mess ordering, and live laundry status updates.
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-3 pt-6 border-t border-slate-800">
            {['Facial Recognition KYC Snapshot', 'Automated Razorpay Invoices', 'Live Room Availability Tracker'].map((feat) => (
              <div key={feat} className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> {feat}
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Area */}
        <div className="lg:col-span-7 p-8 md:p-10 flex flex-col justify-center bg-slate-900/60">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-white">Student Registration</h1>
            <p className="text-xs text-slate-400 mt-1">Create your resident portal account (Unique email enforced)</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input id="reg-name" label="Full Name" placeholder="Student Full Name" value={form.name} onChange={set('name')} error={errors.name} leftIcon={<User className="w-4 h-4" />} required />
            <Input id="reg-email" label="Email Address" type="email" placeholder="student@university.edu" value={form.email} onChange={set('email')} error={errors.email} leftIcon={<Mail className="w-4 h-4" />} required />
            <Input id="reg-phone" label="Mobile Phone" type="tel" placeholder="9876543210" value={form.phone} onChange={set('phone')} leftIcon={<Phone className="w-4 h-4" />} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input id="reg-pass" label="Password" type="password" placeholder="Min. 6 chars" value={form.password} onChange={set('password')} error={errors.password} leftIcon={<Lock className="w-4 h-4" />} required />
              <Input id="reg-confirm" label="Confirm Password" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} leftIcon={<Lock className="w-4 h-4" />} required />
            </div>

            {/* Live Face Photo Registration Widget */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950/60 space-y-3">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-400" /> Live Face Snapshot (KYC Registration)
              </label>

              {facePhoto ? (
                <div className="flex items-center gap-4">
                  <img src={facePhoto} alt="Captured Face" className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-500 shadow-md" />
                  <div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-400 bg-teal-950 px-2.5 py-1 rounded-full border border-teal-800">
                      <ShieldCheck className="w-3.5 h-3.5" /> Face Registered
                    </span>
                    <button type="button" onClick={() => setFacePhoto(null)} className="block text-xs text-rose-400 hover:underline mt-1">Retake Snap</button>
                  </div>
                </div>
              ) : isCameraActive ? (
                <div className="space-y-2">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-40 rounded-2xl object-cover bg-black" />
                  <button type="button" onClick={captureFacePhoto} className="w-full py-2 bg-blue-600 text-white font-semibold rounded-xl text-xs">
                    📸 Take Snap
                  </button>
                </div>
              ) : (
                <button type="button" onClick={startCamera} className="w-full py-2.5 border-2 border-dashed border-slate-700 text-slate-300 font-semibold rounded-xl text-xs hover:border-blue-500 hover:text-blue-400 transition-all">
                  Start Webcam & Register Face Photo
                </button>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Document Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-300">Aadhaar Card Link / No.</label>
                <input
                  type="text"
                  placeholder="Aadhaar Document URL / No."
                  value={form.aadhaarUrl}
                  onChange={set('aadhaarUrl')}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-xs text-white placeholder-slate-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">PAN Card Link / No.</label>
                <input
                  type="text"
                  placeholder="PAN Document URL / No."
                  value={form.panUrl}
                  onChange={set('panUrl')}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-800 bg-slate-950/80 text-xs text-white placeholder-slate-500"
                />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-3d-primary w-full py-3.5 mt-2">
              {isLoading ? 'Creating Account...' : 'Register Student Account'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Already registered?{' '}
            <Link to="/login" className="text-blue-400 font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
