const express = require('express');
const router = express.Router();
const { getComplaints, createComplaint, updateComplaint } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getComplaints);
router.post('/', authorize('student'), createComplaint);
router.patch('/:id', updateComplaint);

module.exports = router;
