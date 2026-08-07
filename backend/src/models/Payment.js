const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['rent', 'security_deposit', 'mess', 'laundry', 'maintenance'],
      default: 'rent',
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
    },
    month: {
      type: String, // e.g. "August 2026"
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'captured', 'failed', 'refunded'],
      default: 'pending',
    },
    razorpayOrderId: {
      type: String,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
    },
    razorpaySignature: {
      type: String,
    },
    paidAt: {
      type: Date,
    },
    receiptNumber: {
      type: String,
      unique: true,
    },
    refundDetails: {
      refundId: String,
      amount: Number,
      refundedAt: Date,
      reason: String,
    },
    remarks: String,
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ propertyId: 1, studentId: 1, status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
