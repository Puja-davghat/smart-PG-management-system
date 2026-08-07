const Complaint = require('../models/Complaint');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getComplaints = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } else if (req.user.pgId) {
      filter.propertyId = req.user.pgId;
    }

    const complaints = await Complaint.find(filter)
      .populate('studentId', 'name email phone roomNumber')
      .populate('assignedStaffId', 'name phone')
      .sort({ createdAt: -1 });

    return successResponse(res, { complaints }, 'Complaints fetched');
  } catch (err) {
    next(err);
  }
};

const createComplaint = async (req, res, next) => {
  try {
    const { category, title, description, photoUrl, priority } = req.body;

    const slaDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours SLA default

    const complaint = await Complaint.create({
      propertyId: req.user.pgId,
      studentId: req.user._id,
      category,
      title,
      description,
      photoUrl,
      priority: priority || 'medium',
      slaDeadline,
      status: 'open',
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`pg:${req.user.pgId}`).emit('complaint:new', complaint);
    }

    return createdResponse(res, { complaint }, 'Complaint submitted successfully');
  } catch (err) {
    next(err);
  }
};

const updateComplaint = async (req, res, next) => {
  try {
    const { status, assignedStaffId, feedback } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return errorResponse(res, 'Complaint not found', 404);

    if (status) {
      complaint.status = status;
      if (status === 'resolved') complaint.resolvedAt = new Date();
    }
    if (assignedStaffId) complaint.assignedStaffId = assignedStaffId;
    if (feedback) complaint.feedback = feedback;

    await complaint.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${complaint.studentId}`).emit('complaint:update', complaint);
      io.to(`pg:${complaint.propertyId}`).emit('complaint:update', complaint);
    }

    return successResponse(res, { complaint }, 'Complaint updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getComplaints,
  createComplaint,
  updateComplaint,
};
