const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    // ─── Basic Info ────────────────────────────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Property name is required'],
      trim: true,
      maxlength: [150, 'Name must be under 150 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['pg', 'hostel_boys', 'hostel_girls', 'hostel_coed', 'student_apartment', 'college_hostel'],
      required: [true, 'Property type is required'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description must be under 1000 characters'],
    },

    // ─── Ownership ────────────────────────────────────────────────────────────
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // ─── Location ─────────────────────────────────────────────────────────────
    address: {
      street: { type: String, required: true },
      locality: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },

    // ─── Contact ──────────────────────────────────────────────────────────────
    contact: {
      phone: String,
      email: String,
      whatsapp: String,
    },

    // ─── Photos ───────────────────────────────────────────────────────────────
    photos: [
      {
        url: String,
        caption: String,
        isPrimary: { type: Boolean, default: false },
      },
    ],
    logoUrl: String,

    // ─── Amenities ────────────────────────────────────────────────────────────
    amenities: {
      wifi: { type: Boolean, default: false },
      ac: { type: Boolean, default: false },
      parking: { type: Boolean, default: false },
      laundry: { type: Boolean, default: false },
      mess: { type: Boolean, default: false },
      cctv: { type: Boolean, default: false },
      gym: { type: Boolean, default: false },
      powerBackup: { type: Boolean, default: false },
      housekeeping: { type: Boolean, default: false },
      security: { type: Boolean, default: false },
      biometricEntry: { type: Boolean, default: false },
      other: [String],
    },

    // ─── Settings ─────────────────────────────────────────────────────────────
    settings: {
      currency: { type: String, default: 'INR' },
      timezone: { type: String, default: 'Asia/Kolkata' },
      rentDueDay: { type: Number, default: 1, min: 1, max: 28 }, // day of month
      lateFeePerDay: { type: Number, default: 50 },
      lateFeeGraceDays: { type: Number, default: 5 },
      allowSelfBooking: { type: Boolean, default: true },
      requireIdProof: { type: Boolean, default: true },
    },

    // ─── Stats (denormalized for dashboard speed) ─────────────────────────────
    stats: {
      totalRooms: { type: Number, default: 0 },
      totalBeds: { type: Number, default: 0 },
      occupiedBeds: { type: Number, default: 0 },
    },

    // ─── Status ───────────────────────────────────────────────────────────────
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false }, // Super Admin verifies
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
propertySchema.index({ location: '2dsphere' });
propertySchema.index({ ownerId: 1, isActive: 1 });

// ─── Auto-generate slug ────────────────────────────────────────────────────────
propertySchema.pre('save', async function (next) {
  if (!this.isModified('name')) return next();
  const baseSlug = this.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  // Ensure uniqueness
  let slug = baseSlug;
  let counter = 1;
  while (await mongoose.model('Property').exists({ slug, _id: { $ne: this._id } })) {
    slug = `${baseSlug}-${counter++}`;
  }
  this.slug = slug;
  next();
});

// ─── Virtual: occupancy rate ──────────────────────────────────────────────────
propertySchema.virtual('occupancyRate').get(function () {
  if (!this.stats.totalBeds) return 0;
  return Math.round((this.stats.occupiedBeds / this.stats.totalBeds) * 100);
});

// ─── Virtual: formatted address ───────────────────────────────────────────────
propertySchema.virtual('fullAddress').get(function () {
  const a = this.address;
  return `${a.street}, ${a.locality || ''} ${a.city}, ${a.state} - ${a.pincode}`.replace(/\s+/g, ' ').trim();
});

module.exports = mongoose.model('Property', propertySchema);
