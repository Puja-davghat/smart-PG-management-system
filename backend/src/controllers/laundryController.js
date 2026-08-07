const Laundry = require('../models/Laundry');
const Notification = require('../models/Notification');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getLaundryRequests = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    }

    const requests = await Laundry.find(filter)
      .populate('studentId', 'name email phone roomNumber')
      .sort({ createdAt: -1 });

    return successResponse(res, { requests }, 'Laundry requests fetched');
  } catch (err) {
    next(err);
  }
};

const createLaundryRequest = async (req, res, next) => {
  try {
    const { clothCount, serviceType, specialInstructions } = req.body;

    const request = await Laundry.create({
      propertyId: req.user.pgId,
      studentId: req.user._id,
      clothCount,
      serviceType: serviceType || 'wash_and_press',
      specialInstructions,
      status: 'pickup_requested',
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('laundry:new', request);
    }

    return createdResponse(res, { request }, 'Laundry pickup request created');
  } catch (err) {
    next(err);
  }
};

const updateLaundryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const request = await Laundry.findById(req.params.id);
    if (!request) return errorResponse(res, 'Laundry request not found', 404);

    request.status = status;
    if (status === 'delivered') request.deliveryDate = new Date();
    await request.save();

    // Create Notification for Student
    const notif = await Notification.create({
      recipientId: request.studentId,
      title: `🧺 Laundry Order ${status.replace('_', ' ').toUpperCase()}`,
      message: `Your laundry request (${request.clothCount} clothes) status has been updated to ${status.replace('_', ' ')}.`,
      type: 'laundry',
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${request.studentId}`).emit('laundry:update', request);
      io.to(`user:${request.studentId}`).emit('notification:new', notif);
    }

    return successResponse(res, { request }, 'Laundry status updated');
  } catch (err) {
    next(err);
  }
};

const getLaundryStats = async (req, res, next) => {
  try {
    const totalOrdersCount = await Laundry.countDocuments();
    const activeWashingCount = await Laundry.countDocuments({ status: { $in: ['pickup_requested', 'washing'] } });
    const deliveredCount = await Laundry.countDocuments({ status: 'delivered' });

    return successResponse(
      res,
      {
        totalOrdersCount,
        activeWashingCount,
        deliveredCount,
      },
      'Laundry stats fetched'
    );
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getLaundryRequests,
  createLaundryRequest,
  updateLaundryStatus,
  getLaundryStats,
};
