const express = require('express');
const router = express.Router();
const { getMessMenu, updateMessMenu, markAttendance, placeFoodOrder, addFeedback } = require('../controllers/messController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getMessMenu);
router.put('/menu', authorize('admin', 'pgOwner', 'superAdmin', 'staff'), updateMessMenu);
router.post('/attendance', authorize('student'), markAttendance);
router.post('/order', authorize('student'), placeFoodOrder);
router.post('/feedback', authorize('student'), addFeedback);

module.exports = router;
