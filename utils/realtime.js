const db = require('./database');

function getSutKelishiVaqti() {
  const hozir = new Date();
  const soat = hozir.getHours();
  
  if (soat >= 6 && soat < 8) {
    return 'ertalab';
  }
  else if (soat >= 18 && soat < 20) {
    return 'kechqurun';
  }
  
  return null;
}

function getBugungiXomAshyo() {
  const data = db.getAllData();
  const bugun = new Date().toLocaleDateString('uz-UZ');
  
  const bugungiXomAshyo = data.xomAshyo.filter(x => 
    x.sana.includes(bugun)
  );
  
  return bugungiXomAshyo.reduce((sum, x) => sum + x.miqdor, 0);
}

function hisoblashIshlab(omborSut) {
  if (omborSut <= 0) {
    return 0;
  }
  
  const mahsulotMiqdori = Math.floor((omborSut * 0.8) / 100);
  
  return mahsulotMiqdori;
}

function yangilashOmborSut(xomAshyo, ishlatilganSut) {
  const data = db.getAllData();
  
  const yangiSut = data.ombor.sut + xomAshyo - ishlatilganSut;
  
  data.ombor.sut = Math.max(0, yangiSut);
  
  db.writeDatabase(data);
  
  return data.ombor.sut;
}

function getUskunalarSamaradorligi() {
  const data = db.getAllData();
  
  const jamiUskunalar = data.uskunalar.length;
  const ishlayotganUskunalar = data.uskunalar.filter(u => u.holat === 'Ishlayapti').length;
  
  if (jamiUskunalar === 0) {
    return 0;
  }
  
  const samaradorlik = (ishlayotganUskunalar / jamiUskunalar) * 100;
  
  return {
    foiz: samaradorlik,
    ishlayotgan: ishlayotganUskunalar,
    jami: jamiUskunalar,
    koeffitsient: ishlayotganUskunalar / jamiUskunalar
  };
}

function getRealIshlabChiqarish(omborSut) {
  const bazaviyIshlab = hisoblashIshlab(omborSut);
  const uskunalar = getUskunalarSamaradorligi();
  
  const realIshlab = Math.floor(bazaviyIshlab * uskunalar.koeffitsient);
  
  return {
    bazaviy: bazaviyIshlab,
    real: realIshlab,
    uskunalarFoizi: uskunalar.foiz,
    uskunalar: uskunalar
  };
}

function getBugungiIshlab() {
  const data = db.getAllData();
  const bugun = new Date().toLocaleDateString('uz-UZ');
  
  const bugungiIshlab = data.ishlab_chiqarish.filter(i => 
    i.sana.includes(bugun)
  );
  
  return bugungiIshlab.length;
}

function getRealStatistika() {
  const data = db.getAllData();
  
  const bugungiXomAshyo = getBugungiXomAshyo();
  
  const omborSut = data.ombor.sut;
  
  const ishlabImkoniyat = getRealIshlabChiqarish(omborSut);
  
  const bugungiIshlab = getBugungiIshlab();
  
  const bugun = new Date().toLocaleDateString('uz-UZ');
  const bugungiIshlabChiqarish = data.ishlab_chiqarish.filter(i => i.sana.includes(bugun));
  const sutIshlatildi = bugungiIshlabChiqarish.reduce((sum, i) => sum + i.sutIshlatildi, 0);
  
  const uskunalar = getUskunalarSamaradorligi();
  
  const sutKelishVaqti = getSutKelishiVaqti();
  
  return {
    bugungiXomAshyo: bugungiXomAshyo.toFixed(2),
    bugungiIshlab: bugungiIshlab,
    sutIshlatildi: sutIshlatildi.toFixed(2),
    omborSut: omborSut.toFixed(2),
    ishlabImkoniyat: ishlabImkoniyat.real,
    ishlabBazaviy: ishlabImkoniyat.bazaviy,
    uskunalarFoizi: uskunalar.foiz.toFixed(1),
    ishlayotganUskunalar: uskunalar.ishlayotgan,
    jamiUskunalar: uskunalar.jami,
    nosozUskunalar: uskunalar.jami - uskunalar.ishlayotgan,
    sutKelishVaqti: sutKelishVaqti,
    sutKelishiAktiv: sutKelishVaqti !== null
  };
}

function getHaftalikSutKelishi() {
  const data = db.getAllData();
  const kunlar = [];
  const miqdorlar = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString('uz-UZ');
    
    const kunNomi = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'][date.getDay()];
    kunlar.push(kunNomi);
    
    const kunlikSut = data.xomAshyo
      .filter(x => x.sana.includes(dateStr))
      .reduce((sum, x) => sum + x.miqdor, 0);
    
    miqdorlar.push(kunlikSut);
  }
  
  return { kunlar, miqdorlar };
}

function getMahsulotlarBoYichaIshlab() {
  const data = db.getAllData();
  const bugun = new Date().toLocaleDateString('uz-UZ');
  
  const mahsulotlar = {
    yogurt: 0,
    qatiq: 0,
    pishloq: 0,
    qaymoq: 0
  };
  
  data.ishlab_chiqarish
    .filter(i => i.sana.includes(bugun))
    .forEach(i => {
      if (mahsulotlar.hasOwnProperty(i.mahsulot)) {
        mahsulotlar[i.mahsulot] += i.miqdor;
      }
    });
  
  return mahsulotlar;
}

function getUskunalarIshVaqti() {
  const data = db.getAllData();
  const kunlar = [];
  const ishlashFoizi = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const kunNomi = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'][date.getDay()];
    kunlar.push(kunNomi);
    
    const uskunalar = getUskunalarSamaradorligi();
    ishlashFoizi.push(uskunalar.foiz);
  }
  
  return { kunlar, ishlashFoizi };
}

module.exports = {
  getSutKelishiVaqti,
  getBugungiXomAshyo,
  hisoblashIshlab,
  yangilashOmborSut,
  getUskunalarSamaradorligi,
  getRealIshlabChiqarish,
  getBugungiIshlab,
  getRealStatistika,
  getHaftalikSutKelishi,
  getMahsulotlarBoYichaIshlab,
  getUskunalarIshVaqti
};
