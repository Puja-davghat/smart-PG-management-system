const express = require('express');
const router = express.Router();
const { getParcels, createParcel, markParcelCollected } = require('../controllers/parcelController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getParcels);
router.post('/', authorize('pgOwner', 'superAdmin', 'staff'), createParcel);
router.patch('/:id/collected', markParcelCollected);

module.exports = router;
