const express = require('express');
const router = express.Router();
const { getVisitors, createVisitorPass, updateVisitorStatus, triggerEmergencySOS } = require('../controllers/visitorController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getVisitors);
router.post('/pass', authorize('student'), createVisitorPass);
router.patch('/:id/status', authorize('pgOwner', 'superAdmin', 'staff'), updateVisitorStatus);
router.post('/sos', triggerEmergencySOS);

module.exports = router;
