const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Notice title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Notice content is required'],
    },
    priority: {
      type: String,
      enum: ['info', 'warning', 'urgent'],
      default: 'info',
    },
    targetAudience: {
      type: String,
      enum: ['all', 'floor', 'room'],
      default: 'all',
    },
    targetValue: String, // floor number or room number if specified
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Notice', noticeSchema);
