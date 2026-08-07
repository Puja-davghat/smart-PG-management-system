const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    pgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      unique: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ─── Plan ─────────────────────────────────────────────────────────────────
    plan: {
      type: String,
      enum: ['trial', 'basic', 'pro', 'enterprise'],
      default: 'trial',
    },
    planLimits: {
      maxRooms: { type: Number, default: 20 },      // trial
      maxStudents: { type: Number, default: 50 },   // trial
      maxStaff: { type: Number, default: 5 },       // trial
      aiFeatures: { type: Boolean, default: false }, // pro+
      whatsappNotifications: { type: Boolean, default: false }, // pro+
      customBranding: { type: Boolean, default: false }, // enterprise
    },

    // ─── Billing ──────────────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ['active', 'trial', 'expired', 'cancelled', 'paused'],
      default: 'trial',
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'quarterly', 'annual'],
      default: 'monthly',
    },
    amount: { type: Number, default: 0 }, // in INR paise or smallest unit
    currency: { type: String, default: 'INR' },

    // ─── Dates ────────────────────────────────────────────────────────────────
    trialEndsAt: {
      type: Date,
      default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
    },
    currentPeriodStart: Date,
    currentPeriodEnd: Date,
    cancelledAt: Date,

    // ─── Payment gateway refs ─────────────────────────────────────────────────
    razorpaySubscriptionId: String,
    razorpayCustomerId: String,

    // ─── Usage ────────────────────────────────────────────────────────────────
    usage: {
      rooms: { type: Number, default: 0 },
      students: { type: Number, default: 0 },
      staff: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
