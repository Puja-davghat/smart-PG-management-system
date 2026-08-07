const Room = require('../models/Room');
const Property = require('../models/Property');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');

const getRooms = async (req, res, next) => {
  try {
    const { propertyId } = req.query;
    let filter = {};
    if (propertyId) filter.propertyId = propertyId;
    else if (req.user.pgId) filter.propertyId = req.user.pgId;

    const rooms = await Room.find(filter).populate('beds.tenantId', 'name email phone avatar');
    return successResponse(res, { rooms }, 'Rooms fetched');
  } catch (err) {
    next(err);
  }
};

const createRoom = async (req, res, next) => {
  try {
    const { propertyId, roomNumber, floor, roomType, sharingCount, rentPerMonth, securityDeposit, facilities } = req.body;

    let targetPropertyId = propertyId || req.user.pgId;
    if (!targetPropertyId) {
      let firstProp = await Property.findOne();
      if (!firstProp) {
        firstProp = await Property.create({
          name: 'Smart PG Main Hostel',
          type: 'pg',
          ownerId: req.user._id,
          address: { street: 'Main Road', city: 'City Center', state: 'State', pincode: '400001' },
        });
      }
      targetPropertyId = firstProp._id;
    }

    const beds = [];
    for (let i = 1; i <= (sharingCount || 2); i++) {
      beds.push({
        bedNumber: `${roomNumber}-${String.fromCharCode(64 + i)}`,
        isOccupied: false,
        monthlyRent: rentPerMonth,
      });
    }

    const room = await Room.create({
      propertyId: targetPropertyId,
      roomNumber,
      floor: floor || 1,
      roomType: roomType || 'double',
      sharingCount: sharingCount || 2,
      beds,
      rentPerMonth,
      securityDeposit: securityDeposit || rentPerMonth * 2,
      facilities: facilities && facilities.length > 0 ? facilities : ['AC', 'WiFi', 'Attached Bathroom'],
    });

    return createdResponse(res, { room }, 'Room created successfully');
  } catch (err) {
    next(err);
  }
};

const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!room) return errorResponse(res, 'Room not found', 404);
    return successResponse(res, { room }, 'Room updated successfully');
  } catch (err) {
    next(err);
  }
};

const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return errorResponse(res, 'Room not found', 404);
    return successResponse(res, {}, 'Room deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRooms,
  createRoom,
  updateRoom,
  deleteRoom,
};
