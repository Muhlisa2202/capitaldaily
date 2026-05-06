const db = require('../utils/database');
const statisticsService = require('../services/statistics.service');
const { logger } = require('../utils/logger');

let data = db.getAllData();

class DashboardController {
  // GET /
  getDashboard(req, res) {
    try {
      // Agar admin bo'lsa, xom-ashyo sahifasiga yo'naltirish
      if (req.session.user.role === 'admin') {
        return res.redirect('/xom-ashyo');
      }
      
      const statistika = statisticsService.calculateDashboardStats(data);
      res.render('dashboard', { data, statistika, user: req.session.user });
    } catch (error) {
      logger.error('Dashboard error:', error);
      res.status(500).render('error', { 
        message: 'Dashboard yuklanishida xatolik',
        user: req.session.user 
      });
    }
  }

  // GET /api/statistika
  getStatisticsAPI(req, res) {
    try {
      const statistika = statisticsService.calculateDashboardStats(data);
      res.json(statistika);
    } catch (error) {
      logger.error('Statistics API error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Statistika yuklanishida xatolik' 
      });
    }
  }
}

module.exports = new DashboardController();
