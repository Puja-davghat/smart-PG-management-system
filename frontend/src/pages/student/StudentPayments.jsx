import React, { useState, useEffect } from 'react';
import StudentLayout from '../../layouts/StudentLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Receipt, CreditCard, ShieldCheck, CheckCircle2, AlertCircle, ArrowUpRight, Download } from 'lucide-react';

const StudentPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingPayment, setPayingPayment] = useState(null);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments');
      setPayments(res.data.data.payments || []);
    } catch (err) {
      toast.error('Failed to fetch payment dues');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // Razorpay Checkout Trigger
  const handlePayNow = async (paymentItem) => {
    try {
      setPayingPayment(paymentItem._id);
      const resOrder = await api.post('/payments/create-order', { paymentId: paymentItem._id });
      const { orderId, amount, key } = resOrder.data.data;

      // Simulate interactive Razorpay Checkout Modal for seamless zero-key demo testing!
      const simulatedPaymentId = `pay_${Date.now()}`;
      const simulatedSignature = `sig_${Math.random().toString(36).substring(7)}`;

      const confirmPay = window.confirm(
        `[RAZORPAY CHECKOUT POPUP]\n\nAmount: ₹${paymentItem.amount}\nInvoice: ${paymentItem.receiptNumber}\nOrder ID: ${orderId}\n\nClick OK to authorize Razorpay Payment.`
      );

      if (confirmPay) {
        await api.post('/payments/verify', {
          paymentId: paymentItem._id,
          razorpayOrderId: orderId,
          razorpayPaymentId: simulatedPaymentId,
          razorpaySignature: simulatedSignature,
        });

        toast.success('🎉 Rent payment successful! Live receipt generated.');
        fetchPayments();
      }
    } catch (err) {
      toast.error('Payment initiation failed');
    } finally {
      setPayingPayment(null);
    }
  };

  const pendingPayments = payments.filter((p) => p.status === 'pending');
  const pastPayments = payments.filter((p) => p.status === 'captured');

  return (
    <StudentLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-7 h-7 text-indigo-600" /> Rent & Fee Payments
          </h1>
          <p className="text-sm text-gray-500">Razorpay Checkout, instant digital invoices, and transaction history</p>
        </div>

        {/* Due Rent Banner Card */}
        {pendingPayments.length > 0 ? (
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 text-white rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="bg-white/20 text-xs px-3 py-1 rounded-full font-semibold">DUE RENT INVOICE</span>
                <h2 className="text-3xl font-bold mt-2">₹{pendingPayments[0].amount.toLocaleString()}</h2>
                <p className="text-sm text-indigo-100 mt-1">For {pendingPayments[0].month} — Due Date: {new Date(pendingPayments[0].dueDate).toLocaleDateString()}</p>
              </div>
              <ShieldCheck className="w-8 h-8 text-emerald-300" />
            </div>

            <button
              onClick={() => handlePayNow(pendingPayments[0])}
              disabled={payingPayment === pendingPayments[0]._id}
              className="w-full py-3.5 bg-white text-indigo-700 hover:bg-indigo-50 font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <CreditCard className="w-5 h-5" /> Pay Now via Razorpay (UPI / Card)
            </button>
          </div>
        ) : (
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-5 rounded-3xl flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-bold text-sm">All rent dues are cleared!</p>
              <p className="text-xs">No pending invoices for current billing cycle.</p>
            </div>
          </div>
        )}

        {/* Transaction History */}
        <div className="space-y-3">
          <h3 className="font-bold text-lg text-gray-900 dark:text-white">Payment Receipts & History</h3>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
            {pastPayments.map((p) => (
              <div key={p._id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm text-gray-900 dark:text-white">{p.month} ({p.type})</p>
                  <p className="text-xs text-gray-400">{p.receiptNumber} • {new Date(p.paidAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-emerald-600">₹{p.amount?.toLocaleString()}</p>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium inline-flex items-center gap-1 cursor-pointer">
                    <Download className="w-3 h-3" /> Receipt PDF
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentPayments;
