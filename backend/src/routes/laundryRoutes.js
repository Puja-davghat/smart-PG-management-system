const express = require('express');
const router = express.Router();
const {
  getLaundryRequests,
  createLaundryRequest,
  updateLaundryStatus,
  getLaundryStats,
} = require('../controllers/laundryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getLaundryRequests);
router.get('/stats', authorize('laundryAdmin', 'admin', 'pgOwner', 'superAdmin'), getLaundryStats);
router.post('/', authorize('student'), createLaundryRequest);
router.patch('/:id/status', authorize('laundryAdmin', 'admin', 'pgOwner', 'superAdmin', 'staff'), updateLaundryStatus);

module.exports = router;
