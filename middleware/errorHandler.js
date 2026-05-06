const { logger } = require('../utils/logger');

// 404 handler
const notFound = (req, res, next) => {
  const error = new Error(`Sahifa topilmadi - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Global error handler
const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  // Log error
  logger.error(`Error: ${err.message}`, {
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    user: req.session?.user?.username || 'Guest'
  });
  
  // Development mode - show full error
  if (process.env.NODE_ENV === 'development') {
    res.status(statusCode).json({
      success: false,
      message: err.message,
      stack: err.stack,
      error: err
    });
  } else {
    // Production mode - hide sensitive info
    res.status(statusCode).json({
      success: false,
      message: statusCode === 500 ? 'Server xatosi yuz berdi' : err.message
    });
  }
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  notFound,
  errorHandler,
  asyncHandler
};
