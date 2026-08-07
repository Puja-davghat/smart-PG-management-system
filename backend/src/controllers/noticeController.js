const Notice = require('../models/Notice');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getNotices = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.pgId) {
      filter.propertyId = req.user.pgId;
    }

    const notices = await Notice.find(filter)
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    return successResponse(res, { notices }, 'Notices fetched');
  } catch (err) {
    next(err);
  }
};

const createNotice = async (req, res, next) => {
  try {
    const { title, content, priority, targetAudience, targetValue } = req.body;

    const notice = await Notice.create({
      propertyId: req.user.pgId,
      title,
      content,
      priority: priority || 'info',
      targetAudience: targetAudience || 'all',
      targetValue,
      createdBy: req.user._id,
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`pg:${req.user.pgId}`).emit('notice:new', notice);
    }

    return createdResponse(res, { notice }, 'Notice published and broadcasted successfully');
  } catch (err) {
    next(err);
  }
};

const deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return errorResponse(res, 'Notice not found', 404);
    return successResponse(res, {}, 'Notice deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotices,
  createNotice,
  deleteNotice,
};
