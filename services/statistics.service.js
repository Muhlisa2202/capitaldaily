const { logger } = require('../utils/logger');

class StatisticsService {
  calculateDashboardStats(data) {
    try {
      const bugun = new Date().toLocaleDateString('uz-UZ');
      
      const bugungiXomAshyo = data.xomAshyo.filter(x => 
        x.sana.includes(bugun)
      );
      
      const bugungiIshlab = data.ishlab_chiqarish.filter(i => 
        i.sana.includes(bugun)
      );
      
      const jami_xom_ashyo = bugungiXomAshyo.reduce((sum, x) => sum + x.miqdor, 0);
      const jami_ishlab_chiqarish = bugungiIshlab.length;
      const jami_sut_ishlatildi = bugungiIshlab.reduce((sum, i) => sum + i.sutIshlatildi, 0);
      
      const ishlayotgan_uskunalar = data.uskunalar.filter(u => u.holat === 'Ishlayapti').length;
      const nosoz_uskunalar = data.uskunalar.filter(u => u.holat === 'Nosoz').length;
      
      return {
        bugungiXomAshyo: jami_xom_ashyo.toFixed(2),
        bugungiIshlab: jami_ishlab_chiqarish,
        sutIshlatildi: jami_sut_ishlatildi.toFixed(2),
        omborSut: data.ombor.sut.toFixed(2),
        ishlayotganUskunalar: ishlayotgan_uskunalar,
        nosozUskunalar: nosoz_uskunalar,
        jamiUskunalar: data.uskunalar.length
      };
    } catch (error) {
      logger.error('Error calculating dashboard stats:', error);
      throw error;
    }
  }

  calculateReportStats(data, period = 'bugun') {
    try {
      const bugun = new Date();
      let filteredSotuvlar = data.sotuvlar || [];
      let davrNomi = 'Bugun';
      
      // Davr bo'yicha filtrlash
      if (period === 'bugun') {
        const bugunStr = bugun.toLocaleDateString('uz-UZ');
        filteredSotuvlar = filteredSotuvlar.filter(s => s.sana.includes(bugunStr));
        davrNomi = 'Bugun';
      } else if (period === 'hafta') {
        const haftaOldin = new Date(bugun);
        haftaOldin.setDate(bugun.getDate() - 7);
        filteredSotuvlar = this.filterByDateRange(filteredSotuvlar, haftaOldin, bugun);
        davrNomi = 'Bu Hafta';
      } else if (period === 'oy') {
        const buOy = bugun.getMonth();
        const buYil = bugun.getFullYear();
        filteredSotuvlar = filteredSotuvlar.filter(s => {
          const sanaParts = s.sana.split(',')[0].split('/');
          const sotuvOy = parseInt(sanaParts[1]) - 1;
          const sotuvYil = parseInt(sanaParts[2]);
          return sotuvOy === buOy && sotuvYil === buYil;
        });
        davrNomi = 'Bu Oy';
      } else if (period === 'yil') {
        const buYil = bugun.getFullYear();
        filteredSotuvlar = filteredSotuvlar.filter(s => {
          const yil = parseInt(s.sana.split('/')[2].split(',')[0]);
          return yil === buYil;
        });
        davrNomi = 'Bu Yil';
      } else {
        davrNomi = 'Barcha Vaqt';
      }
      
      // Hisob-kitoblar
      const jamiDaromad = filteredSotuvlar.reduce((sum, s) => sum + s.jami, 0);
      
      const sotilganXarajat = filteredSotuvlar.reduce((sum, s) => {
        const tanNarx = s.tanNarx || (data.mahsulot_narxlari && data.mahsulot_narxlari[s.mahsulot]?.ishlab_chiqarish || 0);
        return sum + (s.miqdor * tanNarx);
      }, 0);
      
      const omborQiymati = this.calculateWarehouseValue(data);
      const sutQiymati = data.ombor.sut * 5000;
      const jamiAktivlar = jamiDaromad + omborQiymati + sutQiymati;
      const jamiXarajat = data.xomAshyo.reduce((sum, x) => sum + (x.miqdor * x.narx), 0);
      const sofFoyda = jamiAktivlar - jamiXarajat;
      const foydaFoizi = jamiXarajat > 0 ? (sofFoyda / jamiXarajat) * 100 : 0;
      const sotuvlarSoni = filteredSotuvlar.length;
      const foyda = filteredSotuvlar.reduce((sum, s) => sum + (s.foyda || 0), 0);
      
      return {
        davrNomi,
        jamiDaromad,
        jamiXarajat,
        jamiAktivlar,
        omborQiymati,
        sutQiymati,
        sotilganXarajat,
        sofFoyda,
        foydaFoizi,
        sotuvlarSoni,
        foyda
      };
    } catch (error) {
      logger.error('Error calculating report stats:', error);
      throw error;
    }
  }

  calculateWarehouseValue(data) {
    const prices = data.mahsulot_narxlari || {};
    return (
      (data.ombor.yogurt * (prices.yogurt?.ishlab_chiqarish || 6000)) +
      (data.ombor.qatiq * (prices.qatiq?.ishlab_chiqarish || 5500)) +
      (data.ombor.pishloq * (prices.pishloq?.ishlab_chiqarish || 20000)) +
      (data.ombor.qaymoq * (prices.qaymoq?.ishlab_chiqarish || 12000))
    );
  }

  filterByDateRange(items, startDate, endDate) {
    return items.filter(item => {
      const sanaParts = item.sana.split(',')[0].split('/');
      const itemDate = new Date(sanaParts[2], sanaParts[1] - 1, sanaParts[0]);
      return itemDate >= startDate && itemDate <= endDate;
    });
  }

  prepareChartData(data) {
    try {
      const last7Days = [];
      const production = [];
      const rawMaterial = [];
      const expenses = [];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('uz-UZ');
        last7Days.push(dateStr);
        
        const dayProduction = data.ishlab_chiqarish.filter(p => p.sana.includes(dateStr)).length;
        const dayRawMaterial = data.xomAshyo.filter(x => x.sana.includes(dateStr))
          .reduce((sum, x) => sum + x.miqdor, 0);
        const dayExpenses = data.xomAshyo.filter(x => x.sana.includes(dateStr))
          .reduce((sum, x) => sum + (x.miqdor * x.narx), 0);
        
        production.push(dayProduction);
        rawMaterial.push(dayRawMaterial);
        expenses.push(dayExpenses);
      }
      
      const productTypes = [
        data.ombor.yogurt,
        data.ombor.qatiq,
        data.ombor.pishloq,
        data.ombor.qaymoq
      ];
      
      const dokonlar = this.calculateStoreStats(data.sotuvlar);
      const yillikHisobot = this.calculateYearlyReport(data.sotuvlar);
      const songgiMahsulotlar = data.ishlab_chiqarish.slice(-5).reverse();
      
      return {
        dates: last7Days,
        production,
        rawMaterial,
        expenses,
        productTypes,
        dokonlar,
        yillikHisobot,
        songgiMahsulotlar,
        ombor: data.ombor
      };
    } catch (error) {
      logger.error('Error preparing chart data:', error);
      throw error;
    }
  }

  calculateStoreStats(sotuvlar) {
    const dokonlar = {};
    if (sotuvlar) {
      sotuvlar.forEach(sotuv => {
        const mijozNomi = sotuv.mijoz || sotuv.dokon || 'Noma\'lum';
        if (!dokonlar[mijozNomi]) {
          dokonlar[mijozNomi] = {
            yogurt: 0,
            qatiq: 0,
            pishloq: 0,
            qaymoq: 0,
            jami: 0
          };
        }
        dokonlar[mijozNomi][sotuv.mahsulot] += sotuv.miqdor;
        dokonlar[mijozNomi].jami += sotuv.jami;
      });
    }
    return dokonlar;
  }

  calculateYearlyReport(sotuvlar) {
    const yillikHisobot = {};
    if (sotuvlar) {
      sotuvlar.forEach(sotuv => {
        const sanaParts = sotuv.sana.split(',')[0].split('/');
        const yil = sanaParts[2];
        
        if (!yillikHisobot[yil]) {
          yillikHisobot[yil] = {
            sotuvlar: 0,
            daromad: 0,
            mahsulotlar: 0
          };
        }
        yillikHisobot[yil].sotuvlar += sotuv.miqdor;
        yillikHisobot[yil].daromad += sotuv.jami;
        yillikHisobot[yil].mahsulotlar++;
      });
    }
    return yillikHisobot;
  }
}

module.exports = new StatisticsService();
