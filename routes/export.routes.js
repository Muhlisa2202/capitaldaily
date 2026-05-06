const express = require('express');
const router = express.Router();
const exportController = require('../controllers/export.controller');
const { isAuthenticated } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @swagger
 * /export/sotuvlar/excel:
 *   get:
 *     summary: Export sotuvlar to Excel
 *     tags: [Export]
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: Excel file
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/export/sotuvlar/excel', isAuthenticated, asyncHandler(exportController.exportSotuvlarExcel.bind(exportController)));

/**
 * @swagger
 * /export/xom-ashyo/excel:
 *   get:
 *     summary: Export xom ashyo to Excel
 *     tags: [Export]
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: Excel file
 */
router.get('/export/xom-ashyo/excel', isAuthenticated, asyncHandler(exportController.exportXomAshyoExcel.bind(exportController)));

/**
 * @swagger
 * /export/ishlab-chiqarish/excel:
 *   get:
 *     summary: Export ishlab chiqarish to Excel
 *     tags: [Export]
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: Excel file
 */
router.get('/export/ishlab-chiqarish/excel', isAuthenticated, asyncHandler(exportController.exportIshlabExcel.bind(exportController)));

/**
 * @swagger
 * /export/mijozlar/excel:
 *   get:
 *     summary: Export mijozlar to Excel
 *     tags: [Export]
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: Excel file
 */
router.get('/export/mijozlar/excel', isAuthenticated, asyncHandler(exportController.exportMijozlarExcel.bind(exportController)));

/**
 * @swagger
 * /export/{type}/csv:
 *   get:
 *     summary: Export to CSV
 *     tags: [Export]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [sotuvlar, xomAshyo, ishlab, mijozlar]
 *     responses:
 *       200:
 *         description: CSV file
 */
router.get('/export/:type/csv', isAuthenticated, asyncHandler(exportController.exportToCSV.bind(exportController)));

module.exports = router;
