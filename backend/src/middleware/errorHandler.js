const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const HTTP_STATUS = require('../utils/httpStatus');

function notFoundHandler(req, res, next) {
  next(new ApiError(HTTP_STATUS.NOT_FOUND, 'Resource not found'));
}

function errorHandler(err, req, res, next) {
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = err.message || 'Internal server error';
  let details = undefined;

  if (err instanceof ApiError) {
    statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    message = err.message;
    details = err.details;
  }

  // Ensure statusCode is a valid number
  if (typeof statusCode !== 'number' || isNaN(statusCode)) {
    statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  }

  // Skip logging for favicon requests
  if (req.originalUrl === '/favicon.ico') {
    return res.status(statusCode).json({
      message: message,
      details: details,
      traceId: req.headers['x-request-id'] || req.id,
    });
  }

  // Log errors based on severity
  const logData = {
    err: {
      message: err.message,
      stack: err.stack,
      statusCode: statusCode,
    },
    method: req.method,
    url: req.originalUrl,
  };

  if (statusCode >= 500) {
    logger.error(logData, 'API error');
  } else if (statusCode === 404) {
    logger.warn(logData, 'Resource not found');
  } else {
    logger.warn(logData, 'API error');
  }

  res.status(statusCode).json({
    message: message,
    details: details,
    traceId: req.headers['x-request-id'] || req.id,
  });
}

module.exports = { notFoundHandler, errorHandler };

