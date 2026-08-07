const express = require('express');
const router = express.Router();
const { getNotices, createNotice, deleteNotice } = require('../controllers/noticeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getNotices);
router.post('/', authorize('pgOwner', 'superAdmin', 'warden'), createNotice);
router.delete('/:id', authorize('pgOwner', 'superAdmin'), deleteNotice);

module.exports = router;
