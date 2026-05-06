const express = require('express');
const router = express.Router();

// Import all route modules
const authRoutes = require('./auth.routes');
const dashboardRoutes = require('./dashboard.routes');

// Mount routes
router.use('/', authRoutes);
router.use('/', dashboardRoutes);

module.exports = router;
