const express = require('express');
const router = express.Router();
const { getRooms, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getRooms);
router.post('/', authorize('pgOwner', 'superAdmin'), createRoom);
router.put('/:id', authorize('pgOwner', 'superAdmin'), updateRoom);
router.delete('/:id', authorize('pgOwner', 'superAdmin'), deleteRoom);

module.exports = router;
