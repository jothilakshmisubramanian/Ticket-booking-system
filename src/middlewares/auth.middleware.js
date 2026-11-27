const authSecurity = require('../security/auth.security');
const userService = require('../services/user.service');
const { createHttpError } = require('../utils/error.utils');

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createHttpError(401, 'Authorization header with Bearer token is required');
    }

    const token = authHeader.slice(7).trim();
    const payload = authSecurity.verifyToken(token);
    const user = userService.findUserById(payload.sub);

    if (!user) {
      throw createHttpError(401, 'Authenticated user no longer exists');
    }

    req.user = userService.sanitizeUser(user);
    return next();
  } catch (err) {
    return next(err);
  }
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(createHttpError(401, 'Authentication required'));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(createHttpError(403, 'You do not have permission to access this resource'));
  }
  return next();
};

module.exports = {
  authenticate,
  authorizeRoles
};
