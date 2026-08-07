const Parcel = require('../models/Parcel');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getParcels = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } else if (req.user.pgId) {
      filter.propertyId = req.user.pgId;
    }

    const parcels = await Parcel.find(filter)
      .populate('studentId', 'name email phone roomNumber')
      .sort({ createdAt: -1 });

    return successResponse(res, { parcels }, 'Parcels fetched');
  } catch (err) {
    next(err);
  }
};

const createParcel = async (req, res, next) => {
  try {
    const { studentId, carrier, trackingNumber } = req.body;

    const parcel = await Parcel.create({
      propertyId: req.user.pgId,
      studentId,
      carrier,
      trackingNumber,
      loggedByStaffId: req.user._id,
      status: 'notified',
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${studentId}`).emit('parcel:new', parcel);
    }

    return createdResponse(res, { parcel }, 'Parcel logged and student notified');
  } catch (err) {
    next(err);
  }
};

const markParcelCollected = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return errorResponse(res, 'Parcel not found', 404);

    parcel.status = 'collected';
    parcel.collectedAt = new Date();
    await parcel.save();

    return successResponse(res, { parcel }, 'Parcel marked as collected');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getParcels,
  createParcel,
  markParcelCollected,
};
