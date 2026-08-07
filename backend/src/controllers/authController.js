const crypto = require('crypto');
const User = require('../models/User');
const Property = require('../models/Property');
const Subscription = require('../models/Subscription');
const AuditLog = require('../models/AuditLog');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshCookieOptions,
} = require('../utils/jwt');
const { successResponse, createdResponse, errorResponse } = require('../utils/apiResponse');
const { sendWelcomeEmail, sendPasswordResetEmail } = require('../utils/mailer');
const { AppError } = require('../middleware/errorHandler');

// ─── Helper: build token payload ─────────────────────────────────────────────
const buildTokenPayload = (user) => ({
  id: user._id,
  email: user.email,
  role: user.role,
  pgId: user.pgId || null,
});

// ─── Helper: send tokens ─────────────────────────────────────────────────────
const sendTokens = (res, user, statusCode = 200) => {
  const payload = buildTokenPayload(user);
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // Set refresh token as httpOnly cookie
  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

  return res.status(statusCode).json({
    success: true,
    message: statusCode === 201 ? 'Account created successfully' : 'Login successful',
    data: {
      user: user.toSafeObject ? user.toSafeObject() : user,
      accessToken,
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/register
// Student self-registration (or PG Owner self-registration)
// ─────────────────────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const {
      name, email, password, phone, role,
      propertyName, propertyType, propertyAddress, propertyContact,
      facePhotoUrl, aadhaarUrl, panUrl,
    } = req.body;

    // Check for existing email (Enforce 1 email = 1 account)
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return errorResponse(res, 'This email address is already registered. Each student can register only once.', 400);
    }

    const targetRole = role || (propertyName ? 'pgOwner' : 'student');

    // Create User
    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      phone,
      role: targetRole,
      facePhotoUrl,
      aadhaarUrl,
      panUrl,
      kycStatus: (facePhotoUrl || aadhaarUrl) ? 'under_review' : 'pending',
      lastLoginAt: new Date(),
    });

    if (propertyName) {
      const property = new Property({
        name: propertyName,
        type: propertyType || 'pg',
        ownerId: user._id,
        address: propertyAddress || { street: 'TBD', city: 'TBD', state: 'TBD', pincode: '000000' },
        contact: propertyContact || {},
      });
      user.pgId = property._id;
      await property.save();
    }

    await user.save();

    return sendTokens(res, user, 201);
  } catch (err) {
    if (err.code === 11000) {
      return errorResponse(res, 'This email address is already registered. Each student can register only once.', 400);
    }
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Email and password are required.', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    if (!user.isActive) {
      return errorResponse(res, 'Your account has been deactivated. Contact support.', 403);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    return sendTokens(res, user, 200);
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/auth/students ─────────────────────────────────────────────────
const getRegisteredStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email phone roomNumber bedNumber lastLoginAt kycStatus facePhotoUrl aadhaarUrl panUrl utilityBillStatus rentPaymentStatus');
    return successResponse(res, { students }, 'Registered students fetched');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/refresh
// Refresh access token from httpOnly cookie
// ─────────────────────────────────────────────────────────────────────────────
const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return errorResponse(res, 'No refresh token found. Please log in again.', 401);
    }

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return errorResponse(res, 'User not found or deactivated.', 401);
    }

    const payload = buildTokenPayload(user);
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    // Rotate refresh token
    res.cookie('refreshToken', newRefreshToken, getRefreshCookieOptions());

    return successResponse(res, { accessToken: newAccessToken }, 'Token refreshed');
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 'Session expired. Please log in again.', 401);
    }
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/logout
// ─────────────────────────────────────────────────────────────────────────────
const logout = (req, res) => {
  res.clearCookie('refreshToken', { path: '/api/auth' });
  return successResponse(res, {}, 'Logged out successfully');
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/auth/me
// ─────────────────────────────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('pgId', 'name type address contact logoUrl stats')
      .select('-password');

    if (!user) return errorResponse(res, 'User not found.', 404);

    return successResponse(res, { user }, 'Profile fetched');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/forgot-password
// ─────────────────────────────────────────────────────────────────────────────
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return errorResponse(res, 'Email is required.', 400);

    const user = await User.findOne({ email });

    // Don't reveal if user exists
    if (!user) {
      return successResponse(res, {}, 'If this email is registered, you will receive an OTP shortly.');
    }

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    user.passwordResetOtp = otp;
    user.passwordResetOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await user.save({ validateBeforeSave: false });

    // Send email (non-blocking in prod)
    sendPasswordResetEmail(user, otp).catch(console.error);

    return successResponse(res, {}, 'If this email is registered, you will receive an OTP shortly.');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/reset-password
// ─────────────────────────────────────────────────────────────────────────────
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return errorResponse(res, 'Email, OTP, and new password are required.', 400);
    }

    const user = await User.findOne({ email }).select('+passwordResetOtp +passwordResetOtpExpiry');

    if (!user || !user.passwordResetOtp) {
      return errorResponse(res, 'Invalid or expired OTP.', 400);
    }

    if (user.passwordResetOtp !== otp) {
      return errorResponse(res, 'Invalid OTP.', 400);
    }

    if (user.passwordResetOtpExpiry < new Date()) {
      return errorResponse(res, 'OTP has expired. Please request a new one.', 400);
    }

    user.password = newPassword;
    user.passwordResetOtp = undefined;
    user.passwordResetOtpExpiry = undefined;
    await user.save();

    await AuditLog.log({
      actorId: user._id,
      actorName: user.name,
      actorRole: user.role,
      pgId: user.pgId || null,
      action: 'PASSWORD_RESET',
      resource: 'User',
      resourceId: user._id,
      description: `Password reset for "${user.email}"`,
      ipAddress: req.ip,
      severity: 'warning',
    });

    return successResponse(res, {}, 'Password reset successfully. Please log in.');
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/invite
// PG Owner/Warden invites staff or warden — creates pre-activated account
// ─────────────────────────────────────────────────────────────────────────────
const inviteUser = async (req, res, next) => {
  try {
    const { name, email, phone, role, staffType } = req.body;
    const invitedBy = req.user;
    const pgId = req.user.pgId;

    // Only pgOwner/warden can invite
    const allowedToInvite = ['pgOwner', 'warden', 'superAdmin'];
    if (!allowedToInvite.includes(invitedBy.role)) {
      return errorResponse(res, 'You are not authorized to invite users.', 403);
    }

    // Validate invited role
    const invitableRoles = ['warden', 'student', 'staff'];
    if (!invitableRoles.includes(role)) {
      return errorResponse(res, `Cannot invite user with role: ${role}`, 400);
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return errorResponse(res, 'A user with this email already exists.', 409);
    }

    // Generate a temporary password
    const tempPassword = crypto.randomBytes(8).toString('hex');

    const newUser = await User.create({
      name,
      email,
      phone,
      password: tempPassword,
      role,
      pgId,
      staffType: role === 'staff' ? staffType : undefined,
    });

    // Send invite email with temp password
    const { sendEmail } = require('../utils/mailer');
    await sendEmail({
      to: email,
      subject: `You've been invited to ${req.user.pgId} — Smart PG`,
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #f8f7ff;">
          <h1 style="color: #4F46E5;">Smart PG System</h1>
          <h2>You've been invited! 🎉</h2>
          <p>You have been added as a <strong>${role}</strong>.</p>
          <p><strong>Email:</strong> ${email}<br/>
          <strong>Temporary Password:</strong> <code style="background: #ede9fe; padding: 4px 8px; border-radius: 4px;">${tempPassword}</code></p>
          <p>Please log in and change your password immediately.</p>
          <a href="${process.env.FRONTEND_URL}/login" style="background: #4F46E5; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none;">Login →</a>
        </div>
      `,
    }).catch(console.error);

    await AuditLog.log({
      actorId: invitedBy._id,
      actorName: invitedBy.name,
      actorRole: invitedBy.role,
      pgId,
      action: 'USER_INVITED',
      resource: 'User',
      resourceId: newUser._id,
      description: `${invitedBy.name} invited ${name} as ${role}`,
    });

    return createdResponse(res, { user: newUser.toSafeObject() }, 'User invited successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  getRegisteredStudents,
  logout,
  refresh,
  getMe,
  forgotPassword,
  resetPassword,
  inviteUser,
};
