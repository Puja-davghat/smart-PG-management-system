const express = require('express');
const router = express.Router();
const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertyStats,
} = require('../controllers/propertyController');
const { authenticate, authorize } = require('../middleware/auth');

// All property routes require authentication
router.use(authenticate);

router.get('/', authorize('superAdmin', 'pgOwner', 'warden'), getProperties);
router.post('/', authorize('superAdmin'), createProperty);
router.get('/:id', authorize('superAdmin', 'pgOwner', 'warden'), getProperty);
router.get('/:id/stats', authorize('superAdmin', 'pgOwner', 'warden'), getPropertyStats);
router.put('/:id', authorize('superAdmin', 'pgOwner'), updateProperty);
router.delete('/:id', authorize('superAdmin'), deleteProperty);

module.exports = router;
