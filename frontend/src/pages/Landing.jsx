import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2, Users, Receipt, Shirt, Wrench,
  Bell, Shield, BarChart3, ChevronRight, Star,
  CheckCircle, Zap, Globe, ArrowRight, Menu, X,
} from 'lucide-react';
import Button from '../components/ui/Button';

const features = [
  { icon: Building2, title: 'Room & Bed Management', desc: 'Real-time bed availability, digital check-in/out, and room condition checklists.', color: 'bg-primary-100 text-primary-600' },
  { icon: Receipt, title: 'Rent & Payments', desc: 'Online rent collection via Razorpay, auto receipts, due reminders & late fee tracking.', color: 'bg-cta-100 text-cta-600' },
  { icon: Shirt, title: 'Laundry Management', desc: 'Schedule pickups, track order status live, and manage monthly subscriptions.', color: 'bg-accent-100 text-accent-600' },
  { icon: Wrench, title: 'Complaint System', desc: 'AI-powered complaint routing, SLA tracking, and real-time status updates.', color: 'bg-success-50 text-success-700' },
  { icon: Users, title: 'Visitor Management', desc: 'Digital visitor registration, QR passes, and real-time approval for wardens.', color: 'bg-primary-100 text-primary-600' },
  { icon: BarChart3, title: 'Analytics & Reports', desc: 'Occupancy heatmaps, revenue charts, and AI-powered occupancy forecasting.', color: 'bg-cta-100 text-cta-600' },
];

const plans = [
  {
    name: 'Trial',
    price: 'Free',
    duration: '14 days',
    features: ['Up to 20 rooms', '50 students', 'Basic reports', 'Email support'],
    cta: 'Start Free Trial',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '₹1,999',
    duration: '/month',
    features: ['Unlimited rooms', 'AI features', 'WhatsApp alerts', 'Priority support', 'Advanced analytics', 'Razorpay integration'],
    cta: 'Get Started',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    duration: 'pricing',
    features: ['Multi-property', 'Custom branding', 'API access', 'Dedicated manager', 'SLA guarantee'],
    cta: 'Contact Sales',
    highlight: false,
  },
];

const testimonials = [
  { name: 'Rajesh Kumar', role: 'PG Owner, Bangalore', text: 'Rent collection used to take 2 weeks. Now students pay online and I get instant alerts. Game changer!', rating: 5 },
  { name: 'Priya Sharma', role: 'Hostel Warden, Pune', text: 'The complaint management system alone saved me 3 hours daily. Students love the real-time status updates.', rating: 5 },
  { name: 'Arjun Singh', role: 'Student, Delhi', text: 'Booking laundry, paying rent, raising complaints — everything from one app. Way better than WhatsApp groups!', rating: 5 },
];

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Testimonials', href: '#testimonials' },
];

const Landing = () => {
  const navigate = useNavigate();
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-white dark:bg-surface-dark font-body">
      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-surface-dark/80 backdrop-blur-xl border-b border-primary-100/60 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-lg text-primary-950 dark:text-white">Smart<span className="text-gradient">PG</span></span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">Get Started Free</Button>
            </Link>
            <button className="md:hidden btn-icon" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden px-4 pb-4 bg-white dark:bg-surface-dark-1 border-b border-primary-100 dark:border-white/5"
          >
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMobileMenu(false)}
                className="block py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400">
                {l.label}
              </a>
            ))}
          </motion.div>
        )}
      </header>

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-24 pb-32 px-4">
        {/* Mesh background */}
        <div className="absolute inset-0 bg-gradient-mesh pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-gradient-radial from-primary-200/30 to-transparent dark:from-primary-900/20 dark:to-transparent" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-gradient-radial from-accent-200/20 to-transparent dark:from-accent-900/10 dark:to-transparent" />

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-sm font-semibold mb-6 border border-primary-200 dark:border-primary-700"
          >
            <Zap className="w-4 h-4" />
            The #1 PG Management Platform in India
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading font-extrabold text-5xl md:text-7xl text-primary-950 dark:text-white leading-tight mb-6"
          >
            Manage Your PG
            <br />
            <span className="text-gradient">Like a Pro.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            The all-in-one SaaS platform for private PGs, boys'/girls' hostels, and student apartments. Rooms, rent, complaints, laundry, meals — all in one stunning dashboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="w-5 h-5" />}
              onClick={() => navigate('/register')}
            >
              Start Free 14-Day Trial
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/login')}>
              View Live Demo
            </Button>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-gray-500 dark:text-gray-400"
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-success-500" />
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-success-500" />
              Setup in 5 minutes
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-success-500" />
              500+ PGs trust us
            </div>
          </motion.div>
        </div>

        {/* Dashboard preview mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative max-w-5xl mx-auto mt-20"
        >
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-primary-100 dark:border-white/10 bg-gradient-to-br from-primary-50 to-accent-50 dark:from-surface-dark-1 dark:to-surface-dark-2 p-1">
            <div className="rounded-2xl bg-white dark:bg-surface-dark-1 overflow-hidden">
              {/* Mock browser bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-primary-100 dark:border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-danger-400" />
                  <div className="w-3 h-3 rounded-full bg-cta-400" />
                  <div className="w-3 h-3 rounded-full bg-success-500" />
                </div>
                <div className="flex-1 mx-4 h-6 rounded-lg bg-primary-50 dark:bg-white/5 flex items-center px-3">
                  <Globe className="w-3 h-3 text-gray-400 mr-2" />
                  <span className="text-xs text-gray-400">app.smartpg.com/admin</span>
                </div>
              </div>

              {/* Mock dashboard content */}
              <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Students', value: '127', color: 'bg-primary-100', icon: '👥' },
                  { label: 'Occupancy', value: '94%', color: 'bg-cta-100', icon: '🏠' },
                  { label: 'Pending Rent', value: '₹43,200', color: 'bg-danger-50', icon: '💰' },
                  { label: 'Open Complaints', value: '3', color: 'bg-success-50', icon: '🔧' },
                ].map((s) => (
                  <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
                    <p className="text-2xl mb-1">{s.icon}</p>
                    <p className="font-heading font-bold text-xl text-primary-950">{s.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
              {/* Mock chart area */}
              <div className="px-6 pb-6">
                <div className="h-36 rounded-2xl bg-gradient-to-r from-primary-50 to-accent-50 dark:from-white/3 dark:to-white/5 flex items-end gap-2 px-4 pb-4">
                  {[60, 80, 70, 90, 75, 95, 85].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t-lg bg-gradient-primary opacity-70 transition-all" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Glow underneath */}
          <div className="absolute -inset-4 -z-10 bg-gradient-radial from-primary-400/20 to-transparent dark:from-primary-600/10 rounded-full blur-2xl" />
        </motion.div>
      </section>

      {/* ── Features ───────────────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-4 bg-surface-50 dark:bg-surface-dark-1">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary-600 font-semibold text-sm uppercase tracking-wider mb-3">Everything you need</p>
            <h2 className="font-heading font-extrabold text-4xl md:text-5xl text-primary-950 dark:text-white mb-4">
              All Modules. <span className="text-gradient">One Platform.</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto text-lg">
              From room bookings to AI-powered complaint routing — Smart PG covers every corner of PG operations.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="card hover group"
              >
                <div className={`w-12 h-12 rounded-2xl ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-primary-950 dark:text-white mb-2">{f.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary-600 font-semibold text-sm uppercase tracking-wider mb-3">Simple pricing</p>
            <h2 className="font-heading font-extrabold text-4xl md:text-5xl text-primary-950 dark:text-white mb-4">
              Plans for every <span className="text-gradient">PG size</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-3xl border p-8 ${
                  plan.highlight
                    ? 'bg-gradient-primary text-white border-primary-500 shadow-2xl shadow-primary-500/30 scale-105'
                    : 'bg-white dark:bg-surface-dark-1 border-primary-100 dark:border-white/10'
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-cta-500 text-white text-xs font-bold px-3 py-1 rounded-full">Most Popular</span>
                  </div>
                )}
                <p className={`font-heading font-bold text-lg mb-1 ${plan.highlight ? 'text-white' : 'text-primary-950 dark:text-white'}`}>{plan.name}</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className={`font-heading font-extrabold text-4xl ${plan.highlight ? 'text-white' : 'text-primary-950 dark:text-white'}`}>{plan.price}</span>
                  <span className={`text-sm ${plan.highlight ? 'text-white/70' : 'text-gray-400'}`}>{plan.duration}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className={`flex items-center gap-2 text-sm ${plan.highlight ? 'text-white/90' : 'text-gray-600 dark:text-gray-400'}`}>
                      <CheckCircle className={`w-4 h-4 shrink-0 ${plan.highlight ? 'text-white' : 'text-success-500'}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.highlight ? 'cta' : 'secondary'}
                  className="w-full"
                  onClick={() => navigate('/register')}
                >
                  {plan.cta}
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────────────────────── */}
      <section id="testimonials" className="py-24 px-4 bg-surface-50 dark:bg-surface-dark-1">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading font-extrabold text-4xl text-primary-950 dark:text-white mb-4">
              Loved by <span className="text-gradient">PG owners & students</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card"
              >
                <div className="flex mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-cta-400 fill-cta-400" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="font-heading font-semibold text-primary-950 dark:text-white text-sm">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-3xl bg-gradient-primary p-12 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-4 left-8 w-32 h-32 rounded-full border-2 border-white" />
              <div className="absolute bottom-4 right-8 w-48 h-48 rounded-full border-2 border-white" />
            </div>
            <h2 className="font-heading font-extrabold text-4xl mb-4 relative">Ready to modernize your PG?</h2>
            <p className="text-white/80 text-lg mb-8 relative">Join 500+ PG owners who've already transformed their operations.</p>
            <Button variant="cta" size="lg" rightIcon={<ChevronRight className="w-5 h-5" />} onClick={() => navigate('/register')}>
              Start Free Trial — No Credit Card
            </Button>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-primary-100 dark:border-white/5 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-primary-950 dark:text-white">SmartPG</span>
          </div>
          <p className="text-sm text-gray-400">© 2025 Smart PG System. All rights reserved.</p>
          <div className="flex gap-4 text-sm text-gray-400">
            <a href="#" className="hover:text-primary-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-primary-600 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
