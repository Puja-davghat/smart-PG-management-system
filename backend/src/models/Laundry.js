const mongoose = require('mongoose');

const laundrySchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    clothCount: {
      type: Number,
      required: [true, 'Number of clothes is required'],
      min: 1,
    },
    serviceType: {
      type: String,
      enum: ['wash_only', 'wash_and_press', 'press_only', 'wash_and_fold', 'dry_clean'],
      default: 'wash_and_press',
    },
    specialInstructions: String,
    status: {
      type: String,
      enum: ['pickup_requested', 'washing', 'delivered', 'pending', 'received', 'ready'],
      default: 'pickup_requested',
    },
    pickupDate: {
      type: Date,
      default: Date.now,
    },
    deliveryDate: Date,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Laundry', laundrySchema);
