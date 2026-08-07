import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../api/axios';
import io from 'socket.io-client';
import toast from 'react-hot-toast';
import { Receipt, Plus, CheckCircle2, Clock, ArrowUpRight, Mail } from 'lucide-react';

const PaymentsManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const [invoiceData, setInvoiceData] = useState({
    studentId: '',
    type: 'rent',
    amount: 8000,
    month: 'August 2026',
  });

  const [registeredStudents, setRegisteredStudents] = useState([]);

  const fetchData = async () => {
    try {
      const [resPay, resStudents] = await Promise.all([
        api.get('/payments'),
        api.get('/auth/students'),
      ]);
      setPayments(resPay.data.data.payments || []);
      setRegisteredStudents(resStudents.data.data.students || []);
    } catch (err) {
      toast.error('Failed to load payment transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    socket.emit('join:property', 'all');

    socket.on('payment:success', (data) => {
      toast.success(`⚡ LIVE: Payment of ₹${data.amount} captured instantly!`, { duration: 5000 });
      fetchData();
    });

    return () => socket.disconnect();
  }, []);

  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceData.studentId) {
      toast.error('Please select a registered student');
      return;
    }

    try {
      await api.post('/payments/invoice', invoiceData);
      toast.success('Rent Invoice Issued & Automated Email Dispatched to Student!');
      setShowInvoiceModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invoice generation failed');
    }
  };

  const handleRefund = async (paymentId) => {
    try {
      await api.post('/payments/refund', { paymentId, reason: 'Initiated by Admin' });
      toast.success('Refund processed successfully via Razorpay Refunds API');
      fetchData();
    } catch (err) {
      toast.error('Refund processing failed');
    }
  };

  const totalCaptured = payments.filter((p) => p.status === 'captured').reduce((a, b) => a + b.amount, 0);
  const totalPending = payments.filter((p) => p.status === 'pending').reduce((a, b) => a + b.amount, 0);

  return (
    <AdminLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Receipt className="w-7 h-7 text-indigo-600" /> Rent & Payment Settlements (Razorpay Real-Time)
            </h1>
            <p className="text-sm text-gray-500">Live webhook transactions, automated monthly rent invoicing, and email notifications</p>
          </div>
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium shadow-md transition-all"
          >
            <Plus className="w-5 h-5" /> Issue Rent Invoice
          </button>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-400 uppercase">Total Collected (This Month)</p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-1">₹{totalCaptured.toLocaleString()}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 mt-2 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" /> Razorpay Verified Live
            </span>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-400 uppercase">Pending Rent Collectables</p>
            <h3 className="text-2xl font-bold text-amber-500 mt-1">₹{totalPending.toLocaleString()}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-amber-600 mt-2 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full font-medium">
              <Mail className="w-3 h-3" /> Auto Email Alerts Active
            </span>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-400 uppercase">Razorpay Webhook Adapter</p>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-1">HMAC Signature Active</h3>
            <span className="inline-flex items-center gap-1 text-xs text-indigo-600 mt-2 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full font-medium">
              ⚡ Socket.io Realtime Stream
            </span>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 font-semibold border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="p-4">Receipt / Student</th>
                <th className="p-4">Payment Category</th>
                <th className="p-4">Month</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                  <td className="p-4 font-medium text-gray-900 dark:text-white">
                    <div>{p.studentId?.name || 'Registered Resident'}</div>
                    <div className="text-xs text-gray-400">{p.receiptNumber}</div>
                  </td>
                  <td className="p-4 text-gray-700 dark:text-gray-300 capitalize">{p.type}</td>
                  <td className="p-4 text-gray-500">{p.month}</td>
                  <td className="p-4 font-bold text-gray-900 dark:text-white">₹{p.amount?.toLocaleString()}</td>
                  <td className="p-4">
                    {p.status === 'captured' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Captured
                      </span>
                    )}
                    {p.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full">
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </span>
                    )}
                    {p.status === 'refunded' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full">
                        Refunded
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    {p.status === 'captured' && (
                      <button
                        onClick={() => handleRefund(p._id)}
                        className="text-xs font-medium text-rose-600 hover:text-rose-700 hover:underline"
                      >
                        Refund API
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Invoice Modal */}
        {showInvoiceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 shadow-2xl">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Issue Rent Invoice</h2>
              <p className="text-xs text-gray-400 mb-4">Populated strictly with live registered student accounts in database</p>

              <form onSubmit={handleGenerateInvoice} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Select Registered Student</label>
                  <select
                    required
                    value={invoiceData.studentId}
                    onChange={(e) => setInvoiceData({ ...invoiceData, studentId: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  >
                    <option value="">Select a student...</option>
                    {registeredStudents.map((st) => (
                      <option key={st._id} value={st._id}>{st.name} ({st.email})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Billing Month</label>
                  <input
                    type="text"
                    required
                    value={invoiceData.month}
                    onChange={(e) => setInvoiceData({ ...invoiceData, month: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={invoiceData.amount}
                    onChange={(e) => setInvoiceData({ ...invoiceData, amount: parseInt(e.target.value) })}
                    className="w-full mt-1 p-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowInvoiceModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Issue & Email Student</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default PaymentsManagement;
