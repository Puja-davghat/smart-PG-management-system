const Booking = require('../models/Booking');
const Room = require('../models/Room');
const User = require('../models/User');
const Property = require('../models/Property');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getBookings = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } else if (req.user.pgId) {
      filter.propertyId = req.user.pgId;
    }

    const bookings = await Booking.find(filter)
      .populate('studentId', 'name email phone avatar kycStatus')
      .populate('roomId', 'roomNumber floor roomType')
      .populate('propertyId', 'name address')
      .sort({ createdAt: -1 });

    return successResponse(res, { bookings }, 'Bookings fetched');
  } catch (err) {
    next(err);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const { propertyId, studentId, roomId, bedNumber, checkInDate, monthlyRent, securityDeposit, emergencyContact } = req.body;
    const student = studentId || req.user._id;

    // Check room and bed availability
    const room = await Room.findById(roomId);
    if (!room) return errorResponse(res, 'Room not found', 404);

    const bed = room.beds.find((b) => b.bedNumber === bedNumber);
    if (bed && bed.isOccupied) {
      return errorResponse(res, 'Selected bed is already occupied', 400);
    }

    const booking = await Booking.create({
      propertyId: propertyId || room.propertyId,
      studentId: student,
      roomId,
      bedNumber,
      checkInDate: checkInDate || new Date(),
      monthlyRent: monthlyRent || room.rentPerMonth,
      securityDeposit: securityDeposit || room.securityDeposit,
      emergencyContact,
      status: 'active',
    });

    // Mark bed as occupied
    if (bed) {
      bed.isOccupied = true;
      bed.tenantId = student;
      await room.save();
    }

    // Update User pgId and room Number
    await User.findByIdAndUpdate(student, {
      pgId: room.propertyId,
      roomNumber: room.roomNumber,
    });

    // Recalculate property occupied beds count
    const allRooms = await Room.find({ propertyId: room.propertyId });
    let occupiedBeds = 0;
    allRooms.forEach((r) => {
      occupiedBeds += r.beds.filter((b) => b.isOccupied).length;
    });
    await Property.findByIdAndUpdate(room.propertyId, { 'stats.occupiedBeds': occupiedBeds });

    return createdResponse(res, { booking }, 'Tenant check-in completed successfully');
  } catch (err) {
    next(err);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, agreementSigned, kycVerified } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return errorResponse(res, 'Booking not found', 404);

    if (status) booking.status = status;
    if (agreementSigned !== undefined) booking.agreementSigned = agreementSigned;
    if (kycVerified !== undefined) {
      booking.kycVerified = kycVerified;
      if (kycVerified) {
        await User.findByIdAndUpdate(booking.studentId, { kycStatus: 'verified' });
      }
    }

    await booking.save();
    return successResponse(res, { booking }, 'Booking status updated');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getBookings,
  createBooking,
  updateBookingStatus,
};
