const AppError = require('../utils/appError');
const { verifyAccessToken } = require('../utils/tokens');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(
      401,
      'UNAUTHORIZED',
      'Missing or invalid authorization header'
    );
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    throw new AppError(
      401,
      'UNAUTHORIZED',
      'Invalid or expired access token'
    );
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError(
        403,
        'FORBIDDEN',
        'Insufficient permissions'
      );
    }

    next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
};