const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema(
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
    visitorName: {
      type: String,
      required: [true, 'Visitor name is required'],
    },
    visitorPhone: {
      type: String,
      required: [true, 'Visitor phone number is required'],
    },
    relation: String,
    expectedDate: {
      type: Date,
      required: true,
    },
    passCode: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'checked_in', 'checked_out'],
      default: 'approved',
    },
    checkInTime: Date,
    checkOutTime: Date,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Visitor', visitorSchema);
