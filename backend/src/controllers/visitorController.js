const Visitor = require('../models/Visitor');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getVisitors = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } else if (req.user.pgId) {
      filter.propertyId = req.user.pgId;
    }

    const visitors = await Visitor.find(filter)
      .populate('studentId', 'name email phone roomNumber')
      .sort({ createdAt: -1 });

    return successResponse(res, { visitors }, 'Visitors fetched');
  } catch (err) {
    next(err);
  }
};

const createVisitorPass = async (req, res, next) => {
  try {
    const { visitorName, visitorPhone, relation, expectedDate } = req.body;
    const passCode = `PASS-${Math.floor(100000 + Math.random() * 900000)}`;

    const visitor = await Visitor.create({
      propertyId: req.user.pgId,
      studentId: req.user._id,
      visitorName,
      visitorPhone,
      relation,
      expectedDate: expectedDate || new Date(),
      passCode,
      status: 'approved',
    });

    return createdResponse(res, { visitor }, 'Visitor pass created successfully');
  } catch (err) {
    next(err);
  }
};

const updateVisitorStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) return errorResponse(res, 'Visitor pass not found', 404);

    visitor.status = status;
    if (status === 'checked_in') visitor.checkInTime = new Date();
    if (status === 'checked_out') visitor.checkOutTime = new Date();
    await visitor.save();

    return successResponse(res, { visitor }, 'Visitor status updated');
  } catch (err) {
    next(err);
  }
};

// ─── Emergency SOS Alert ─────────────────────────────────────────────────────
const triggerEmergencySOS = async (req, res, next) => {
  try {
    const { location, notes } = req.body;
    const io = req.app.get('io');

    const sosData = {
      studentId: req.user._id,
      studentName: req.user.name,
      phone: req.user.phone,
      roomNumber: req.user.roomNumber,
      propertyId: req.user.pgId,
      timestamp: new Date(),
      location: location || 'PG Premises',
      notes: notes || 'EMERGENCY SOS BUTTON TRIGGERED BY STUDENT',
    };

    if (io) {
      io.to(`pg:${req.user.pgId}`).emit('sos:alert', sosData);
    }

    return successResponse(res, { sosData }, 'EMERGENCY SOS ALERT BROADCASTED TO WARDEN & SECURITY IMMEDIATELY!');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getVisitors,
  createVisitorPass,
  updateVisitorStatus,
  triggerEmergencySOS,
};
