const HTTP_STATUS = require('../utils/httpStatus');
const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/jwt');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Missing auth token'));
  }

  try {
    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
    req.user = payload;
    return next();
  } catch (error) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired token'));
  }
}

/**
 * Middleware pour vérifier que l'utilisateur a le rôle requis
 * @param {...string} allowedRoles - Rôles autorisés (ex: 'admin', 'learner')
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    // L'utilisateur doit être authentifié (authenticate doit être appelé avant)
    if (!req.user) {
      return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authentication required'));
    }

    // Log pour déboguer
    const logger = require('../utils/logger');
    logger.info({ 
      userRole: req.user.role, 
      allowedRoles, 
      userId: req.user.sub 
    }, 'Authorization check');

    // Vérifier si le rôle de l'utilisateur est dans la liste des rôles autorisés
    if (!allowedRoles.includes(req.user.role)) {
      logger.warn({ 
        userRole: req.user.role, 
        allowedRoles 
      }, 'Access denied - insufficient role');
      return next(
        new ApiError(
          HTTP_STATUS.FORBIDDEN,
          `Access denied. Required role: ${allowedRoles.join(' or ')}`
        )
      );
    }

    return next();
  };
}

module.exports = { authenticate, authorize };

