import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { authAPI } from '../api/auth';
import useAuthStore from '../store/useAuthStore';
import usePropertyStore from '../store/usePropertyStore';

const ROLE_DASHBOARDS = {
  superAdmin: '/superadmin',
  admin: '/admin',
  pgOwner: '/admin',
  laundryAdmin: '/laundry-admin',
  warden: '/admin',
  student: '/student',
  staff: '/staff',
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuthStore();
  const { setCurrentProperty } = usePropertyStore();
  const from = location.state?.from?.pathname;

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);

    setIsLoading(true);
    setErrors({});

    try {
      const res = await authAPI.login({ email: form.email, password: form.password });
      const { user, accessToken } = res.data.data;

      setAuth(user, accessToken);
      if (user.pgId) setCurrentProperty(user.pgId);

      toast.success(`Welcome back, ${user.name.split(' ')[0]}! 👋`);

      const dest = from || ROLE_DASHBOARDS[user.role] || '/';
      navigate(dest, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
      if (msg.toLowerCase().includes('password')) {
        setErrors({ password: msg });
      } else if (msg.toLowerCase().includes('email')) {
        setErrors({ email: msg });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (role) => {
    const demos = {
      admin: { email: 'admin@smartpg.com', password: 'Admin@123' },
      laundryAdmin: { email: 'laundry@smartpg.com', password: 'Laundry@123' },
      student: { email: 'student@demo.com', password: 'Demo@123' },
    };
    const d = demos[role];
    if (d) {
      setForm(d);
      toast('Demo credentials loaded!', { icon: '✨' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-teal-600/15 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/90 backdrop-blur-2xl shadow-2xl relative z-10"
      >
        {/* Left Form Area */}
        <div className="lg:col-span-7 p-8 md:p-10 flex flex-col justify-center bg-slate-900/60">
          <Link to="/" className="flex items-center gap-3 font-extrabold text-xl mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center shadow-lg shadow-blue-600/30">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-white">SmartPG Living</span>
          </Link>

          <h1 className="text-2xl font-extrabold text-white">Welcome Back 👋</h1>
          <p className="text-xs text-slate-400 mt-1 mb-6">Sign in to your PG Management Portal</p>

          {/* Quick Demo Login Preset Buttons */}
          <div className="mb-6">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Quick Demo Preset Logins:</span>
            <div className="flex flex-wrap gap-2">
              {[
                { role: 'admin', label: '🔑 PG Admin Owner' },
                { role: 'laundryAdmin', label: '🧺 Laundry Desk Admin' },
                { role: 'student', label: '🎓 Resident Student' },
              ].map((d) => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => fillDemo(d.role)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 border border-slate-700 text-blue-300 hover:bg-slate-700 hover:text-white transition-all"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="login-email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
              leftIcon={<Mail className="w-4 h-4" />}
              required
            />

            <Input
              id="login-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="w-4 h-4 text-slate-400" /> : <Eye className="w-4 h-4 text-slate-400" />}
                </button>
              }
              required
            />

            <button type="submit" disabled={isLoading} className="btn-3d-primary w-full py-3.5 mt-2">
              {isLoading ? 'Signing In...' : 'Sign In to Portal'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            New resident student?{' '}
            <Link to="/register" className="text-blue-400 font-bold hover:underline">Register Student Account</Link>
          </p>
        </div>

        {/* Right Visual Banner — Deep Navy */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-8 md:p-10 flex flex-col justify-between text-white border-l border-slate-800/80 relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/30 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> 3D Digital Living Portal
            </span>
            <h2 className="text-3xl font-extrabold text-white leading-tight">
              Smart Living, Fully Automated.
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Managing PG rooms, rent collections via Razorpay, daily mess meals, and laundry tracking in one platform.
            </p>
          </div>

          <div className="relative z-10 space-y-2 pt-6 border-t border-slate-800">
            {['✅ Razorpay Webhooks Active', '✅ Real-time Socket.io Alerts', '✅ Live KYC Face Snapshot'].map((item) => (
              <p key={item} className="text-xs font-semibold text-slate-300">{item}</p>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
