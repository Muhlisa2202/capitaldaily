const rateLimit = require('express-rate-limit');
const { logger } = require('../utils/logger');

// General rate limiter
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    message: 'Juda ko\'p so\'rov yuborildi. Iltimos, keyinroq urinib ko\'ring.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Juda ko\'p so\'rov yuborildi. Iltimos, keyinroq urinib ko\'ring.'
    });
  }
});

// Strict limiter for login attempts
const loginLimiter = rateLimit({
  windowMs: parseInt(process.env.LOGIN_TIMEOUT_MINUTES) * 60 * 1000 || 15 * 60 * 1000,
  max: parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Juda ko\'p login urinishlari. 15 daqiqadan keyin qayta urinib ko\'ring.'
  },
  handler: (req, res) => {
    logger.warn(`Login rate limit exceeded for IP: ${req.ip}, Username: ${req.body.username}`);
    res.status(429).json({
      success: false,
      message: 'Juda ko\'p login urinishlari. 15 daqiqadan keyin qayta urinib ko\'ring.'
    });
  }
});

// API rate limiter
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30,
  message: {
    success: false,
    message: 'API so\'rovlari limiti oshdi. 1 daqiqa kuting.'
  }
});

module.exports = {
  generalLimiter,
  loginLimiter,
  apiLimiter
};
