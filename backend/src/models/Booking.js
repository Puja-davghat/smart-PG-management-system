const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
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
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    bedNumber: {
      type: String,
      required: true,
    },
    checkInDate: {
      type: Date,
      required: true,
    },
    checkOutDate: {
      type: Date,
    },
    monthlyRent: {
      type: Number,
      required: true,
    },
    securityDeposit: {
      type: Number,
      default: 0,
    },
    depositPaid: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    kycDocumentType: {
      type: String,
      enum: ['aadhaar', 'pan', 'passport', 'student_id'],
      default: 'aadhaar',
    },
    kycDocumentUrl: {
      type: String,
    },
    kycVerified: {
      type: Boolean,
      default: false,
    },
    agreementSigned: {
      type: Boolean,
      default: false,
    },
    agreementPdfUrl: {
      type: String,
    },
    emergencyContact: {
      name: String,
      relation: String,
      phone: String,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ propertyId: 1, studentId: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
