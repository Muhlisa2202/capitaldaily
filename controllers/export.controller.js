const db = require('../utils/database');
const ExportUtil = require('../utils/export');
const { logger } = require('../utils/logger');

let data = db.getAllData();

class ExportController {
  // Export sotuvlar to Excel
  async exportSotuvlarExcel(req, res) {
    try {
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Sana', key: 'sana', width: 20 },
        { header: 'Mijoz', key: 'mijoz', width: 20 },
        { header: 'Mahsulot', key: 'mahsulot', width: 15 },
        { header: 'Miqdor', key: 'miqdor', width: 12 },
        { header: 'Narx', key: 'narx', width: 15, format: ExportUtil.formatCurrency },
        { header: 'Jami', key: 'jami', width: 15, format: ExportUtil.formatCurrency },
        { header: 'Foyda', key: 'foyda', width: 15, format: ExportUtil.formatCurrency }
      ];

      const buffer = await ExportUtil.exportToExcel(data.sotuvlar || [], {
        sheetName: 'Sotuvlar',
        columns,
        title: 'Sotuvlar Hisoboti',
        author: req.session.user.fullname
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=sotuvlar-${Date.now()}.xlsx`);
      res.send(buffer);

      logger.info(`Sotuvlar exported to Excel by ${req.session.user.username}`);
    } catch (error) {
      logger.error('Export sotuvlar Excel error:', error);
      res.status(500).json({ success: false, message: 'Export xatosi' });
    }
  }

  // Export xom ashyo to Excel
  async exportXomAshyoExcel(req, res) {
    try {
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Sana', key: 'sana', width: 20 },
        { header: 'Fermer', key: 'fermer', width: 20 },
        { header: 'Miqdor (L)', key: 'miqdor', width: 12 },
        { header: 'Yog\'lilik (%)', key: 'yoglilik', width: 12 },
        { header: 'Sifat', key: 'sifat', width: 12 },
        { header: 'Narx', key: 'narx', width: 15, format: ExportUtil.formatCurrency }
      ];

      const buffer = await ExportUtil.exportToExcel(data.xomAshyo || [], {
        sheetName: 'Xom Ashyo',
        columns,
        title: 'Xom Ashyo Hisoboti',
        author: req.session.user.fullname
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=xom-ashyo-${Date.now()}.xlsx`);
      res.send(buffer);

      logger.info(`Xom ashyo exported to Excel by ${req.session.user.username}`);
    } catch (error) {
      logger.error('Export xom ashyo Excel error:', error);
      res.status(500).json({ success: false, message: 'Export xatosi' });
    }
  }

  // Export ishlab chiqarish to Excel
  async exportIshlabExcel(req, res) {
    try {
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Sana', key: 'sana', width: 20 },
        { header: 'Mahsulot', key: 'mahsulot', width: 15 },
        { header: 'Miqdor', key: 'miqdor', width: 12 },
        { header: 'Sut Ishlatildi (L)', key: 'sutIshlatildi', width: 15 },
        { header: 'Holat', key: 'holat', width: 12 }
      ];

      const buffer = await ExportUtil.exportToExcel(data.ishlab_chiqarish || [], {
        sheetName: 'Ishlab Chiqarish',
        columns,
        title: 'Ishlab Chiqarish Hisoboti',
        author: req.session.user.fullname
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=ishlab-chiqarish-${Date.now()}.xlsx`);
      res.send(buffer);

      logger.info(`Ishlab chiqarish exported to Excel by ${req.session.user.username}`);
    } catch (error) {
      logger.error('Export ishlab chiqarish Excel error:', error);
      res.status(500).json({ success: false, message: 'Export xatosi' });
    }
  }

  // Export mijozlar to Excel
  async exportMijozlarExcel(req, res) {
    try {
      const columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Nomi', key: 'nomi', width: 25 },
        { header: 'Turi', key: 'turi', width: 15 },
        { header: 'Telefon', key: 'telefon', width: 18 },
        { header: 'Email', key: 'email', width: 25 },
        { header: 'Manzil', key: 'manzil', width: 30 },
        { header: 'Jami Sotuvlar', key: 'jamiSotuvlar', width: 15, format: ExportUtil.formatCurrency },
        { header: 'Qarz', key: 'qarz', width: 15, format: ExportUtil.formatCurrency },
        { header: 'Oxirgi Sotuv', key: 'oxirgiSotuv', width: 15 }
      ];

      const buffer = await ExportUtil.exportToExcel(data.mijozlar || [], {
        sheetName: 'Mijozlar',
        columns,
        title: 'Mijozlar Ro\'yxati',
        author: req.session.user.fullname
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=mijozlar-${Date.now()}.xlsx`);
      res.send(buffer);

      logger.info(`Mijozlar exported to Excel by ${req.session.user.username}`);
    } catch (error) {
      logger.error('Export mijozlar Excel error:', error);
      res.status(500).json({ success: false, message: 'Export xatosi' });
    }
  }

  // Export to CSV
  async exportToCSV(req, res) {
    try {
      const { type } = req.params; // sotuvlar, xomAshyo, ishlab, mijozlar
      
      let dataToExport = [];
      let columns = [];
      let filename = '';

      switch (type) {
        case 'sotuvlar':
          dataToExport = data.sotuvlar || [];
          columns = [
            { header: 'ID', key: 'id' },
            { header: 'Sana', key: 'sana' },
            { header: 'Mijoz', key: 'mijoz' },
            { header: 'Mahsulot', key: 'mahsulot' },
            { header: 'Miqdor', key: 'miqdor' },
            { header: 'Narx', key: 'narx' },
            { header: 'Jami', key: 'jami' },
            { header: 'Foyda', key: 'foyda' }
          ];
          filename = `sotuvlar-${Date.now()}.csv`;
          break;
        
        case 'xomAshyo':
          dataToExport = data.xomAshyo || [];
          columns = [
            { header: 'ID', key: 'id' },
            { header: 'Sana', key: 'sana' },
            { header: 'Fermer', key: 'fermer' },
            { header: 'Miqdor', key: 'miqdor' },
            { header: 'Yoglilik', key: 'yoglilik' },
            { header: 'Sifat', key: 'sifat' },
            { header: 'Narx', key: 'narx' }
          ];
          filename = `xom-ashyo-${Date.now()}.csv`;
          break;
        
        default:
          return res.status(400).json({ success: false, message: 'Noto\'g\'ri tur' });
      }

      const filePath = await ExportUtil.exportToCSV(dataToExport, {
        columns,
        filename
      });

      res.download(filePath, filename, (err) => {
        if (err) {
          logger.error('CSV download error:', err);
        }
        // Clean up file after download
        setTimeout(() => {
          if (require('fs').existsSync(filePath)) {
            require('fs').unlinkSync(filePath);
          }
        }, 5000);
      });

      logger.info(`${type} exported to CSV by ${req.session.user.username}`);
    } catch (error) {
      logger.error('Export CSV error:', error);
      res.status(500).json({ success: false, message: 'Export xatosi' });
    }
  }
}

module.exports = new ExportController();
