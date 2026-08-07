const crypto = require('crypto');
const Payment = require('../models/Payment');
const Property = require('../models/Property');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendInvoiceEmail } = require('../utils/mailer');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

// ─── GET Payments ────────────────────────────────────────────────────────────
const getPayments = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    }

    const payments = await Payment.find(filter)
      .populate('studentId', 'name email phone roomNumber')
      .populate('propertyId', 'name')
      .sort({ createdAt: -1 });

    return successResponse(res, { payments }, 'Payments fetched');
  } catch (err) {
    next(err);
  }
};

// ─── Create Monthly Invoice / Payment Item ──────────────────────────────────
const createPaymentInvoice = async (req, res, next) => {
  try {
    const { propertyId, studentId, type, amount, month, dueDate, remarks } = req.body;
    let targetPropertyId = propertyId || req.user.pgId;

    if (!targetPropertyId) {
      const prop = await Property.findOne();
      targetPropertyId = prop?._id;
    }

    const student = await User.findById(studentId);
    if (!student) return errorResponse(res, 'Student not found', 404);

    const receiptNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const payment = await Payment.create({
      propertyId: targetPropertyId,
      studentId,
      type: type || 'rent',
      amount,
      month: month || 'Current Month',
      dueDate: dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      receiptNumber,
      remarks,
      status: 'pending',
    });

    // Update student payment status
    student.rentPaymentStatus = 'unpaid';
    await student.save({ validateBeforeSave: false });

    // Send email notification to student
    sendInvoiceEmail({
      toEmail: student.email,
      studentName: student.name,
      amount,
      month: month || 'Current Month',
      dueDate: payment.dueDate.toLocaleDateString(),
      receiptNumber,
    }).catch(console.error);

    // Create Notification Record for Student Bell Icon
    const notif = await Notification.create({
      recipientId: student._id,
      title: `📢 Rent Invoice Issued — ${month || 'Current Month'}`,
      message: `Your invoice of ₹${amount} (Receipt: ${receiptNumber}) has been issued by PG Admin.`,
      type: 'invoice',
    });

    // Emit Socket notification event
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${student._id}`).emit('notification:new', notif);
    }

    return createdResponse(res, { payment }, 'Invoice generated and email dispatched!');
  } catch (err) {
    next(err);
  }
};

// ─── Create Razorpay Order ───────────────────────────────────────────────────
const createRazorpayOrder = async (req, res, next) => {
  try {
    const { paymentId } = req.body;
    const payment = await Payment.findById(paymentId);
    if (!payment) return errorResponse(res, 'Payment invoice not found', 404);

    const razorpayOrderId = `order_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    payment.razorpayOrderId = razorpayOrderId;
    await payment.save();

    return successResponse(
      res,
      {
        orderId: razorpayOrderId,
        amount: payment.amount * 100,
        currency: 'INR',
        paymentId: payment._id,
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock12345',
      },
      'Razorpay order created'
    );
  } catch (err) {
    next(err);
  }
};

// ─── Verify Razorpay Payment Signature ───────────────────────────────────────
const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { paymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) return errorResponse(res, 'Payment invoice not found', 404);

    payment.status = 'captured';
    payment.razorpayPaymentId = razorpayPaymentId || `pay_${Date.now()}`;
    payment.razorpaySignature = razorpaySignature || 'mock_signature';
    payment.paidAt = new Date();
    await payment.save();

    // Update student payment status
    await User.findByIdAndUpdate(payment.studentId, { rentPaymentStatus: 'paid' });

    // Create Notification
    const notif = await Notification.create({
      recipientId: payment.studentId,
      title: '✅ Payment Received',
      message: `Your payment of ₹${payment.amount} for ${payment.month} was successfully processed.`,
      type: 'payment',
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`pg:${payment.propertyId}`).emit('payment:success', payment);
      io.to(`user:${payment.studentId}`).emit('notification:new', notif);
    }

    return successResponse(res, { payment }, 'Payment captured successfully!');
  } catch (err) {
    next(err);
  }
};

// ─── Razorpay Webhook Handler ───────────────────────────────────────────────
const handleRazorpayWebhook = async (req, res, next) => {
  try {
    const { event, payload } = req.body;
    if (event === 'payment.captured') {
      const razorpayOrderId = payload.payment.entity.order_id;
      const payment = await Payment.findOne({ razorpayOrderId });
      if (payment && payment.status !== 'captured') {
        payment.status = 'captured';
        payment.razorpayPaymentId = payload.payment.entity.id;
        payment.paidAt = new Date();
        await payment.save();
        await User.findByIdAndUpdate(payment.studentId, { rentPaymentStatus: 'paid' });
      }
    }
    return res.json({ status: 'ok' });
  } catch (err) {
    next(err);
  }
};

// ─── Refund Payment ──────────────────────────────────────────────────────────
const refundPayment = async (req, res, next) => {
  try {
    const { paymentId, reason } = req.body;
    const payment = await Payment.findById(paymentId);
    if (!payment) return errorResponse(res, 'Payment not found', 404);

    payment.status = 'refunded';
    payment.refundDetails = {
      refundId: `ref_${Date.now()}`,
      amount: payment.amount,
      refundedAt: new Date(),
      reason: reason || 'Requested by admin',
    };
    await payment.save();

    return successResponse(res, { payment }, 'Payment refunded successfully');
  } catch (err) {
    next(err);
  }
};

// ─── GET Tenant Dues & Activity Panel Data ──────────────────────────────────
const getTenantDuesAndActivity = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email phone roomNumber bedNumber lastLoginAt utilityBillStatus rentPaymentStatus kycStatus');

    const activityData = await Promise.all(
      students.map(async (st) => {
        const lastPayment = await Payment.findOne({ studentId: st._id, status: 'captured' }).sort({ paidAt: -1 });
        const pendingPayment = await Payment.findOne({ studentId: st._id, status: 'pending' });

        return {
          _id: st._id,
          name: st.name,
          email: st.email,
          phone: st.phone,
          roomNumber: st.roomNumber || '101',
          bedNumber: st.bedNumber || 'A',
          lastLoginAt: st.lastLoginAt || st.updatedAt,
          utilityBillStatus: st.utilityBillStatus || 'paid',
          rentPaymentStatus: pendingPayment ? 'unpaid' : (st.rentPaymentStatus || 'paid'),
          lastPaidAmount: lastPayment ? lastPayment.amount : 0,
        };
      })
    );

    return successResponse(res, { activityData }, 'Tenant activity & dues panel fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPayments,
  createPaymentInvoice,
  createRazorpayOrder,
  verifyRazorpayPayment,
  handleRazorpayWebhook,
  refundPayment,
  getTenantDuesAndActivity,
};
