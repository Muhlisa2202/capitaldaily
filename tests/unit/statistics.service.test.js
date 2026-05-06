const statisticsService = require('../../services/statistics.service');

describe('StatisticsService', () => {
  const mockData = {
    xomAshyo: [
      {
        id: 1,
        sana: new Date().toLocaleDateString('uz-UZ') + ', 10:00:00',
        fermer: 'Test Fermer',
        miqdor: 100,
        yoglilik: 3.5,
        sifat: 'A\'lo',
        narx: 5000
      }
    ],
    ishlab_chiqarish: [
      {
        id: 1,
        sana: new Date().toLocaleDateString('uz-UZ') + ', 11:00:00',
        mahsulot: 'yogurt',
        miqdor: 50,
        sutIshlatildi: 60,
        holat: 'Tayyor'
      }
    ],
    sotuvlar: [
      {
        id: 1,
        sana: new Date().toLocaleDateString('uz-UZ') + ', 12:00:00',
        mijoz: 'Test Mijoz',
        mahsulot: 'yogurt',
        miqdor: 10,
        narx: 8000,
        tanNarx: 6000,
        jami: 80000,
        foyda: 20000
      }
    ],
    ombor: {
      sut: 1000,
      yogurt: 40,
      qatiq: 30,
      pishloq: 10,
      qaymoq: 5
    },
    mahsulot_narxlari: {
      yogurt: { ishlab_chiqarish: 6000, sotuv: 8000 },
      qatiq: { ishlab_chiqarish: 5500, sotuv: 7000 },
      pishloq: { ishlab_chiqarish: 20000, sotuv: 25000 },
      qaymoq: { ishlab_chiqarish: 12000, sotuv: 15000 }
    },
    uskunalar: [
      { id: 1, nomi: 'Uskuna 1', holat: 'Ishlayapti' },
      { id: 2, nomi: 'Uskuna 2', holat: 'Nosoz' },
      { id: 3, nomi: 'Uskuna 3', holat: 'Ishlayapti' }
    ]
  };

  describe('calculateDashboardStats', () => {
    test('should calculate dashboard statistics correctly', () => {
      const stats = statisticsService.calculateDashboardStats(mockData);

      expect(stats).toHaveProperty('bugungiXomAshyo');
      expect(stats).toHaveProperty('bugungiIshlab');
      expect(stats).toHaveProperty('sutIshlatildi');
      expect(stats).toHaveProperty('omborSut');
      expect(stats).toHaveProperty('ishlayotganUskunalar');
      expect(stats).toHaveProperty('nosozUskunalar');
      expect(stats).toHaveProperty('jamiUskunalar');

      expect(parseFloat(stats.bugungiXomAshyo)).toBe(100);
      expect(stats.bugungiIshlab).toBe(1);
      expect(parseFloat(stats.sutIshlatildi)).toBe(60);
      expect(parseFloat(stats.omborSut)).toBe(1000);
      expect(stats.ishlayotganUskunalar).toBe(2);
      expect(stats.nosozUskunalar).toBe(1);
      expect(stats.jamiUskunalar).toBe(3);
    });
  });

  describe('calculateWarehouseValue', () => {
    test('should calculate warehouse value correctly', () => {
      const value = statisticsService.calculateWarehouseValue(mockData);

      const expected = 
        (40 * 6000) +  // yogurt
        (30 * 5500) +  // qatiq
        (10 * 20000) + // pishloq
        (5 * 12000);   // qaymoq

      expect(value).toBe(expected);
    });
  });

  describe('calculateReportStats', () => {
    test('should calculate report stats for today', () => {
      const report = statisticsService.calculateReportStats(mockData, 'bugun');

      expect(report).toHaveProperty('davrNomi', 'Bugun');
      expect(report).toHaveProperty('jamiDaromad');
      expect(report).toHaveProperty('jamiXarajat');
      expect(report).toHaveProperty('sofFoyda');
      expect(report).toHaveProperty('foydaFoizi');
      expect(report).toHaveProperty('sotuvlarSoni');

      expect(report.jamiDaromad).toBe(80000);
      expect(report.sotuvlarSoni).toBe(1);
    });

    test('should calculate report stats for all time', () => {
      const report = statisticsService.calculateReportStats(mockData, 'hammasi');

      expect(report.davrNomi).toBe('Barcha Vaqt');
      expect(report.sotuvlarSoni).toBe(1);
    });
  });

  describe('calculateStoreStats', () => {
    test('should calculate store statistics', () => {
      const stores = statisticsService.calculateStoreStats(mockData.sotuvlar);

      expect(stores).toHaveProperty('Test Mijoz');
      expect(stores['Test Mijoz']).toHaveProperty('yogurt', 10);
      expect(stores['Test Mijoz']).toHaveProperty('jami', 80000);
    });

    test('should handle empty sales', () => {
      const stores = statisticsService.calculateStoreStats([]);
      expect(stores).toEqual({});
    });
  });

  describe('prepareChartData', () => {
    test('should prepare chart data correctly', () => {
      const chartData = statisticsService.prepareChartData(mockData);

      expect(chartData).toHaveProperty('dates');
      expect(chartData).toHaveProperty('production');
      expect(chartData).toHaveProperty('rawMaterial');
      expect(chartData).toHaveProperty('expenses');
      expect(chartData).toHaveProperty('productTypes');
      expect(chartData).toHaveProperty('dokonlar');
      expect(chartData).toHaveProperty('ombor');

      expect(chartData.dates).toHaveLength(7);
      expect(chartData.production).toHaveLength(7);
      expect(chartData.productTypes).toEqual([40, 30, 10, 5]);
    });
  });
});
