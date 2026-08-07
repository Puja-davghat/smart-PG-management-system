const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    // ─── Who ──────────────────────────────────────────────────────────────────
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorName: String,
    actorRole: String,

    // ─── Tenant scope ─────────────────────────────────────────────────────────
    pgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      index: true,
    },

    // ─── What ─────────────────────────────────────────────────────────────────
    action: {
      type: String,
      required: true,
      // Examples: 'USER_LOGIN', 'ROOM_CREATED', 'PAYMENT_MADE', 'COMPLAINT_RESOLVED'
    },
    resource: {
      type: String,
      required: true,
      // Examples: 'User', 'Room', 'Payment', 'Complaint'
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    // ─── Detail ───────────────────────────────────────────────────────────────
    description: String,
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // ─── Context ──────────────────────────────────────────────────────────────
    ipAddress: String,
    userAgent: String,

    // ─── Severity ─────────────────────────────────────────────────────────────
    severity: {
      type: String,
      enum: ['info', 'warning', 'critical'],
      default: 'info',
    },
  },
  {
    timestamps: true,
    // Don't allow updates — audit logs are immutable
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
auditLogSchema.index({ pgId: 1, createdAt: -1 });
auditLogSchema.index({ actorId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
// TTL: auto-delete logs older than 1 year
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

/**
 * Static helper to create an audit log entry
 */
auditLogSchema.statics.log = async function (data) {
  try {
    await this.create(data);
  } catch (err) {
    // Audit logging should never break the main flow
    console.error('AuditLog write error:', err.message);
  }
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
