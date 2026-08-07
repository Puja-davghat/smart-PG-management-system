const express = require('express');
const router = express.Router();
const { getBookings, createBooking, updateBookingStatus } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getBookings);
router.post('/', authorize('pgOwner', 'superAdmin', 'student'), createBooking);
router.patch('/:id/status', authorize('pgOwner', 'superAdmin'), updateBookingStatus);

module.exports = router;
