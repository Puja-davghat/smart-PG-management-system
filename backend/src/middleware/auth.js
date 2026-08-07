const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');

/**
 * authenticate — verifies JWT from Authorization header
 * Attaches req.user on success
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Authentication required. Please log in.', 401);
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return errorResponse(res, 'Token missing.', 401);
    }

    const decoded = verifyAccessToken(token);

    // Fetch fresh user from DB (catches deactivated accounts)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return errorResponse(res, 'User not found. Token may be invalid.', 401);
    }

    if (!user.isActive) {
      return errorResponse(res, 'Your account has been deactivated. Contact support.', 403);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 'Session expired. Please refresh your token.', 401);
    }
    if (err.name === 'JsonWebTokenError') {
      return errorResponse(res, 'Invalid token.', 401);
    }
    next(err);
  }
};

/**
 * authorize — role-based access control
 * Usage: authorize('superAdmin', 'pgOwner')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required.', 401);
    }
    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `Access denied. Required roles: ${roles.join(', ')}. Your role: ${req.user.role}`,
        403
      );
    }
    next();
  };
};

/**
 * scopeToPG — ensures every query is scoped to the user's property
 * Attaches req.pgId (ObjectId) for use in controllers
 * Super admin can pass ?pgId= query param to scope to any property
 */
const scopeToPG = (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, 'Authentication required.', 401);
  }

  if (req.user.role === 'superAdmin') {
    // Super admin: use query param if provided, else no scope
    req.pgId = req.query.pgId || null;
  } else {
    // Everyone else: always scoped to their own pgId
    req.pgId = req.user.pgId;
    if (!req.pgId) {
      return errorResponse(res, 'No property associated with your account.', 400);
    }
  }

  next();
};

/**
 * optionalAuth — attach user if token present, but don't block if absent
 * Useful for public routes that show different content for logged-in users
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.split(' ')[1];
    if (!token) return next();

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.user = user;
    }
    next();
  } catch {
    // Silently ignore auth errors for optional auth
    next();
  }
};

module.exports = { authenticate, protect: authenticate, authorize, scopeToPG, optionalAuth };
