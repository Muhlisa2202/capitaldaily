const ExcelJS = require('exceljs');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const fs = require('fs');
const { logger } = require('./logger');

/**
 * Export utility for Excel and CSV
 */
class ExportUtil {
  /**
   * Export data to Excel
   * @param {Array} data - Data to export
   * @param {Object} options - Export options
   * @returns {Promise<Buffer>} Excel file buffer
   */
  static async exportToExcel(data, options = {}) {
    try {
      const {
        sheetName = 'Sheet1',
        columns = [],
        title = 'Export',
        author = 'Kapital Dairy'
      } = options;

      const workbook = new ExcelJS.Workbook();
      workbook.creator = author;
      workbook.created = new Date();
      
      const worksheet = workbook.addWorksheet(sheetName);
      
      // Add title
      worksheet.mergeCells('A1', `${String.fromCharCode(65 + columns.length - 1)}1`);
      const titleCell = worksheet.getCell('A1');
      titleCell.value = title;
      titleCell.font = { size: 16, bold: true };
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
      titleCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF667eea' }
      };
      worksheet.getRow(1).height = 30;
      
      // Add date
      worksheet.mergeCells('A2', `${String.fromCharCode(65 + columns.length - 1)}2`);
      const dateCell = worksheet.getCell('A2');
      dateCell.value = `Sana: ${new Date().toLocaleDateString('uz-UZ')}`;
      dateCell.alignment = { horizontal: 'center' };
      worksheet.getRow(2).height = 20;
      
      // Add headers
      worksheet.addRow([]);
      const headerRow = worksheet.addRow(columns.map(col => col.header));
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4a5568' }
      };
      headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
      headerRow.height = 25;
      
      // Set column widths
      columns.forEach((col, index) => {
        worksheet.getColumn(index + 1).width = col.width || 15;
      });
      
      // Add data
      data.forEach(item => {
        const row = columns.map(col => {
          const value = this.getNestedValue(item, col.key);
          return col.format ? col.format(value) : value;
        });
        const dataRow = worksheet.addRow(row);
        dataRow.alignment = { vertical: 'middle' };
      });
      
      // Add borders
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 2) {
          row.eachCell(cell => {
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
          });
        }
      });
      
      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();
      logger.info(`Excel export created: ${data.length} rows`);
      return buffer;
    } catch (error) {
      logger.error('Excel export error:', error);
      throw error;
    }
  }

  /**
   * Export data to CSV
   * @param {Array} data - Data to export
   * @param {Object} options - Export options
   * @returns {Promise<String>} CSV file path
   */
  static async exportToCSV(data, options = {}) {
    try {
      const {
        columns = [],
        filename = `export-${Date.now()}.csv`,
        outputDir = './exports'
      } = options;

      // Create exports directory if not exists
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const filePath = path.join(outputDir, filename);
      
      const csvWriter = createObjectCsvWriter({
        path: filePath,
        header: columns.map(col => ({
          id: col.key,
          title: col.header
        }))
      });

      // Format data
      const formattedData = data.map(item => {
        const formatted = {};
        columns.forEach(col => {
          const value = this.getNestedValue(item, col.key);
          formatted[col.key] = col.format ? col.format(value) : value;
        });
        return formatted;
      });

      await csvWriter.writeRecords(formattedData);
      logger.info(`CSV export created: ${filePath}`);
      return filePath;
    } catch (error) {
      logger.error('CSV export error:', error);
      throw error;
    }
  }

  /**
   * Get nested object value
   * @param {Object} obj - Object
   * @param {String} path - Path
   * @returns {*} Value
   */
  static getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Format number with thousand separators
   * @param {Number} num - Number
   * @returns {String} Formatted number
   */
  static formatNumber(num) {
    return num?.toLocaleString('uz-UZ') || '0';
  }

  /**
   * Format currency
   * @param {Number} amount - Amount
   * @returns {String} Formatted currency
   */
  static formatCurrency(amount) {
    return `${this.formatNumber(amount)} so'm`;
  }

  /**
   * Clean up old export files
   * @param {String} dir - Directory
   * @param {Number} maxAge - Max age in milliseconds
   */
  static cleanupOldExports(dir = './exports', maxAge = 24 * 60 * 60 * 1000) {
    try {
      if (!fs.existsSync(dir)) return;

      const files = fs.readdirSync(dir);
      const now = Date.now();

      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stats = fs.statSync(filePath);
        const age = now - stats.mtimeMs;

        if (age > maxAge) {
          fs.unlinkSync(filePath);
          logger.info(`Deleted old export file: ${file}`);
        }
      });
    } catch (error) {
      logger.error('Cleanup exports error:', error);
    }
  }
}

module.exports = ExportUtil;
