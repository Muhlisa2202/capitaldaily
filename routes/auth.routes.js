const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { isNotAuthenticated } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');

// Login routes
router.get('/login', isNotAuthenticated, authController.getLogin);
router.post('/login', loginLimiter, asyncHandler(authController.postLogin.bind(authController)));

// Register routes
router.get('/register', isNotAuthenticated, authController.getRegister);
router.post('/register', asyncHandler(authController.postRegister.bind(authController)));

// Logout route
router.get('/logout', authController.logout.bind(authController));

module.exports = router;
