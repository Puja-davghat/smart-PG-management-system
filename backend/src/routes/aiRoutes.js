const express = require('express');
const router = express.Router();
const { processAIChat, getPredictiveAnalytics } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/chat', processAIChat);
router.get('/analytics', getPredictiveAnalytics);

module.exports = router;
