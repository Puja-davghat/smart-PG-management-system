import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';

// ── Lazy-loaded pages ─────────────────────────────────────────────────────────
const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const RoomsManagement = lazy(() => import('./pages/admin/RoomsManagement'));
const TenantsManagement = lazy(() => import('./pages/admin/TenantsManagement'));
const PaymentsManagement = lazy(() => import('./pages/admin/PaymentsManagement'));
const MessManagement = lazy(() => import('./pages/admin/MessManagement'));
const LaundryManagement = lazy(() => import('./pages/admin/LaundryManagement'));
const ComplaintsManagement = lazy(() => import('./pages/admin/ComplaintsManagement'));
const VisitorsManagement = lazy(() => import('./pages/admin/VisitorsManagement'));
const ParcelsManagement = lazy(() => import('./pages/admin/ParcelsManagement'));
const NoticesManagement = lazy(() => import('./pages/admin/NoticesManagement'));
const AnalyticsPage = lazy(() => import('./pages/admin/AnalyticsPage'));

// Laundry Admin Portal
const LaundryAdminDashboard = lazy(() => import('./pages/laundryAdmin/LaundryAdminDashboard'));

// Super Admin
const SuperAdminDashboard = lazy(() => import('./pages/superadmin/SuperAdminDashboard'));

// Student
const StudentHome = lazy(() => import('./pages/student/StudentHome'));
const StudentRoom = lazy(() => import('./pages/student/StudentRoom'));
const StudentPayments = lazy(() => import('./pages/student/StudentPayments'));
const StudentMess = lazy(() => import('./pages/student/StudentMess'));
const StudentLaundry = lazy(() => import('./pages/student/StudentLaundry'));
const StudentComplaints = lazy(() => import('./pages/student/StudentComplaints'));
const StudentVisitors = lazy(() => import('./pages/student/StudentVisitors'));
const StudentParcels = lazy(() => import('./pages/student/StudentParcels'));
const StudentNotices = lazy(() => import('./pages/student/StudentNotices'));
const StudentSOS = lazy(() => import('./pages/student/StudentSOS'));

// ── Full-page loading fallback ────────────────────────────────────────────────
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-dark bg-gradient-mesh">
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <div className="w-14 h-14 rounded-full border-4 border-indigo-200" />
        <div className="absolute inset-0 w-14 h-14 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
      </div>
      <p className="text-sm font-medium text-gray-500">Loading Smart PG System...</p>
    </div>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1a1830',
            color: '#f0efff',
            borderRadius: '12px',
            fontSize: '14px',
          },
        }}
      />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Public ─────────────────────────────────────────────────────── */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ── Dashboard redirect ───────────────────────────────────── */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* ── Laundry Admin Portal ───────────────────────────────────────── */}
          <Route
            path="/laundry-admin"
            element={
              <ProtectedRoute roles={['laundryAdmin', 'admin', 'pgOwner', 'superAdmin']}>
                <LaundryAdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ── Admin (PG Owner / Warden / Admin) ─────────────────────────── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/rooms" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><RoomsManagement /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><TenantsManagement /></ProtectedRoute>} />
          <Route path="/admin/payments" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><PaymentsManagement /></ProtectedRoute>} />
          <Route path="/admin/laundry" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><LaundryManagement /></ProtectedRoute>} />
          <Route path="/admin/mess" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><MessManagement /></ProtectedRoute>} />
          <Route path="/admin/complaints" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><ComplaintsManagement /></ProtectedRoute>} />
          <Route path="/admin/parcels" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><ParcelsManagement /></ProtectedRoute>} />
          <Route path="/admin/visitors" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><VisitorsManagement /></ProtectedRoute>} />
          <Route path="/admin/notices" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><NoticesManagement /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute roles={['admin', 'pgOwner', 'warden', 'superAdmin']}><AnalyticsPage /></ProtectedRoute>} />

          {/* ── Student Portal ────────────────────────────────────────────── */}
          <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentHome /></ProtectedRoute>} />
          <Route path="/student/room" element={<ProtectedRoute roles={['student']}><StudentRoom /></ProtectedRoute>} />
          <Route path="/student/payments" element={<ProtectedRoute roles={['student']}><StudentPayments /></ProtectedRoute>} />
          <Route path="/student/laundry" element={<ProtectedRoute roles={['student']}><StudentLaundry /></ProtectedRoute>} />
          <Route path="/student/mess" element={<ProtectedRoute roles={['student']}><StudentMess /></ProtectedRoute>} />
          <Route path="/student/complaints" element={<ProtectedRoute roles={['student']}><StudentComplaints /></ProtectedRoute>} />
          <Route path="/student/parcels" element={<ProtectedRoute roles={['student']}><StudentParcels /></ProtectedRoute>} />
          <Route path="/student/visitors" element={<ProtectedRoute roles={['student']}><StudentVisitors /></ProtectedRoute>} />
          <Route path="/student/notices" element={<ProtectedRoute roles={['student']}><StudentNotices /></ProtectedRoute>} />
          <Route path="/student/sos" element={<ProtectedRoute roles={['student']}><StudentSOS /></ProtectedRoute>} />

          {/* ── 404 ────────────────────────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
