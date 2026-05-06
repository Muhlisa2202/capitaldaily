const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { isAuthenticated } = require('../middleware/auth');

// Dashboard route
router.get('/', isAuthenticated, dashboardController.getDashboard.bind(dashboardController));

// API route
router.get('/api/statistika', dashboardController.getStatisticsAPI.bind(dashboardController));

module.exports = router;
