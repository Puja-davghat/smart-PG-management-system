const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ROLES = ['superAdmin', 'admin', 'pgOwner', 'laundryAdmin', 'warden', 'student', 'staff'];
const STAFF_TYPES = ['laundry', 'mess', 'maintenance', 'security', 'general'];

const userSchema = new mongoose.Schema(
  {
    // ─── Identity ──────────────────────────────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name must be under 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },

    // ─── Role ──────────────────────────────────────────────────────────────────
    role: {
      type: String,
      enum: ROLES,
      required: true,
      default: 'student',
    },
    pgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      index: true,
    },

    // ─── Staff-specific ───────────────────────────────────────────────────────
    staffType: {
      type: String,
      enum: STAFF_TYPES,
    },

    // ─── Student & KYC details ────────────────────────────────────────────────
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
    },
    roomNumber: String,
    bedNumber: String,
    admissionDate: Date,
    emergencyContact: {
      name: String,
      phone: String,
      relation: String,
    },

    // ─── KYC & Face Registration ──────────────────────────────────────────────
    facePhotoUrl: String,
    aadhaarUrl: String,
    panUrl: String,
    kycStatus: {
      type: String,
      enum: ['pending', 'under_review', 'verified', 'rejected'],
      default: 'pending',
    },

    // ─── Tenant Activity & Dues Status ────────────────────────────────────────
    lastLoginAt: Date,
    utilityBillStatus: {
      type: String,
      enum: ['paid', 'unpaid'],
      default: 'paid',
    },
    rentPaymentStatus: {
      type: String,
      enum: ['paid', 'unpaid', 'overdue'],
      default: 'paid',
    },

    // ─── Profile ──────────────────────────────────────────────────────────────
    avatar: {
      type: String,
      default: null,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ pgId: 1, role: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
