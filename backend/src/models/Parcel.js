const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema(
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
    carrier: {
      type: String,
      required: true, // e.g. "Amazon", "Flipkart", "BlueDart"
    },
    trackingNumber: String,
    status: {
      type: String,
      enum: ['received', 'notified', 'collected'],
      default: 'received',
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
    collectedAt: Date,
    loggedByStaffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Parcel', parcelSchema);
