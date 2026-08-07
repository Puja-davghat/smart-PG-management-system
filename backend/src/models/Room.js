const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema({
  bedNumber: { type: String, required: true },
  isOccupied: { type: Boolean, default: false },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  monthlyRent: { type: Number, required: true },
});

const roomSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true,
    },
    floor: {
      type: Number,
      default: 1,
    },
    roomType: {
      type: String,
      enum: ['single', 'double', 'triple', 'four_sharing', 'dormitory'],
      default: 'double',
    },
    sharingCount: {
      type: Number,
      required: true,
      default: 2,
    },
    beds: [bedSchema],
    rentPerMonth: {
      type: Number,
      required: [true, 'Monthly rent is required'],
    },
    securityDeposit: {
      type: Number,
      default: 0,
    },
    facilities: {
      type: [String],
      default: ['AC', 'WiFi', 'Attached Bathroom'],
    },
    photos: [String],
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ propertyId: 1, roomNumber: 1 }, { unique: true });

module.exports = mongoose.model('Room', roomSchema);
