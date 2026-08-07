const Property = require('../models/Property');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const AuditLog = require('../models/AuditLog');
const { successResponse, createdResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/properties
// Super Admin: all properties | PG Owner/Warden: their own
// ─────────────────────────────────────────────────────────────────────────────
const getProperties = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, status, type } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};

    if (req.user.role !== 'superAdmin') {
      filter.ownerId = req.user._id;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'address.city': { $regex: search, $options: 'i' } },
      ];
    }

    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (type) filter.type = type;

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate('ownerId', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Property.countDocuments(filter),
    ]);

    return paginatedResponse(res, properties, total, page, limit, 'Properties fetched');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/properties/:id
// ─────────────────────────────────────────────────────────────────────────────
const getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('ownerId', 'name email phone avatar');

    if (!property) return errorResponse(res, 'Property not found.', 404);

    // Scope check: non-superadmin can only view their own property
    if (
      req.user.role !== 'superAdmin' &&
      property.ownerId._id.toString() !== req.user._id.toString() &&
      req.user.pgId?.toString() !== property._id.toString()
    ) {
      return errorResponse(res, 'Access denied.', 403);
    }

    // Get subscription
    const subscription = await Subscription.findOne({ pgId: property._id }).select('-__v');

    return successResponse(res, { property, subscription }, 'Property fetched');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/properties
// Super Admin creates a property directly (no self-registration)
// ─────────────────────────────────────────────────────────────────────────────
const createProperty = async (req, res, next) => {
  try {
    const { ownerId, ...propertyData } = req.body;

    // Verify owner exists and is a pgOwner
    if (ownerId) {
      const owner = await User.findById(ownerId);
      if (!owner) return errorResponse(res, 'Owner not found.', 404);
      if (owner.role !== 'pgOwner') return errorResponse(res, 'Owner must have pgOwner role.', 400);
    }

    const property = await Property.create({
      ...propertyData,
      ownerId: ownerId || req.user._id,
    });

    await AuditLog.log({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      pgId: property._id,
      action: 'PROPERTY_CREATED',
      resource: 'Property',
      resourceId: property._id,
      description: `Property "${property.name}" created by ${req.user.name}`,
    });

    return createdResponse(res, { property }, 'Property created');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/properties/:id
// ─────────────────────────────────────────────────────────────────────────────
const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return errorResponse(res, 'Property not found.', 404);

    // Scope check
    if (
      req.user.role !== 'superAdmin' &&
      property.ownerId.toString() !== req.user._id.toString()
    ) {
      return errorResponse(res, 'Access denied. You can only edit your own property.', 403);
    }

    // Fields that only super admin can change
    const restrictedFields = ['isVerified', 'ownerId'];
    if (req.user.role !== 'superAdmin') {
      restrictedFields.forEach((f) => delete req.body[f]);
    }

    const updated = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    await AuditLog.log({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      pgId: property._id,
      action: 'PROPERTY_UPDATED',
      resource: 'Property',
      resourceId: property._id,
      description: `Property "${property.name}" updated`,
    });

    return successResponse(res, { property: updated }, 'Property updated');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/properties/:id
// Super Admin only — soft delete
// ─────────────────────────────────────────────────────────────────────────────
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return errorResponse(res, 'Property not found.', 404);

    property.isActive = false;
    await property.save();

    await AuditLog.log({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'PROPERTY_DEACTIVATED',
      resource: 'Property',
      resourceId: property._id,
      description: `Property "${property.name}" deactivated`,
      severity: 'warning',
    });

    return successResponse(res, {}, 'Property deactivated');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/properties/:id/stats
// Dashboard stats for a property
// ─────────────────────────────────────────────────────────────────────────────
const getPropertyStats = async (req, res, next) => {
  try {
    const pgId = req.params.id;

    const [property, studentCount, staffCount, subscription] = await Promise.all([
      Property.findById(pgId),
      User.countDocuments({ pgId, role: 'student', isActive: true }),
      User.countDocuments({ pgId, role: 'staff', isActive: true }),
      Subscription.findOne({ pgId }),
    ]);

    if (!property) return errorResponse(res, 'Property not found.', 404);

    return successResponse(
      res,
      {
        occupancy: {
          totalBeds: property.stats.totalBeds,
          occupiedBeds: property.stats.occupiedBeds,
          availableBeds: property.stats.totalBeds - property.stats.occupiedBeds,
          rate: property.occupancyRate,
        },
        people: { students: studentCount, staff: staffCount },
        subscription: subscription
          ? { plan: subscription.plan, status: subscription.status, trialEndsAt: subscription.trialEndsAt }
          : null,
      },
      'Stats fetched'
    );
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertyStats,
};
