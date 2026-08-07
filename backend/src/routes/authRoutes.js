const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getRegisteredStudents,
  refresh,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  inviteUser,
} = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');

// ── Public routes ─────────────────────────────────────────────────────────────
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.post('/reset-password', passwordResetLimiter, resetPassword);

// ── Protected routes ──────────────────────────────────────────────────────────
router.get('/me', authenticate, getMe);
router.get('/students', authenticate, getRegisteredStudents);
router.post('/invite', authenticate, authorize('superAdmin', 'admin', 'pgOwner', 'warden'), inviteUser);

module.exports = router;
