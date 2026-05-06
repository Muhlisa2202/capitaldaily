const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../database.json');

function readDatabase() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialData = {
        users: [],
        xomAshyo: [],
        ishlab_chiqarish: [],
        ombor: {
          sut: 0,
          yogurt: 0,
          qatiq: 0,
          pishloq: 0,
          qaymoq: 0
        },
        uskunalar: [
          { id: 1, nomi: 'Pasterlash apparati', holat: 'Ishlayapti', temperatura: 72 },
          { id: 2, nomi: 'Yogurt tayyorlash idishi', holat: 'Ishlayapti', temperatura: 42 },
          { id: 3, nomi: 'Pishloq pressi', holat: 'Ishlayapti', bosim: 85 },
          { id: 4, nomi: 'Sovutish kamerasi', holat: 'Ishlayapti', temperatura: 4 }
        ]
      };
      writeDatabase(initialData);
      return initialData;
    }
    
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Ma\'lumotlar bazasini o\'qishda xatolik:', error);
    return null;
  }
}

function writeDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Ma\'lumotlar bazasiga yozishda xatolik:', error);
    return false;
  }
}

function addXomAshyo(item) {
  const db = readDatabase();
  db.xomAshyo.push(item);
  db.ombor.sut += item.miqdor;
  writeDatabase(db);
  return db;
}

function addIshlab(item) {
  const db = readDatabase();
  db.ishlab_chiqarish.push(item);
  db.ombor.sut -= item.sutIshlatildi;
  db.ombor[item.mahsulot] += item.miqdor;
  writeDatabase(db);
  return db;
}

function addUser(user) {
  const db = readDatabase();
  db.users.push(user);
  writeDatabase(db);
  return db;
}

function deleteUser(userId) {
  const db = readDatabase();
  db.users = db.users.filter(u => u.id !== userId);
  writeDatabase(db);
  return db;
}

function updateUskunaHolat(uskunaId, holat) {
  const db = readDatabase();
  const uskuna = db.uskunalar.find(u => u.id == uskunaId);
  if (uskuna) {
    uskuna.holat = holat;
    writeDatabase(db);
  }
  return db;
}

function getAllData() {
  return readDatabase();
}

function cleanOldData() {
  const db = readDatabase();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  db.xomAshyo = db.xomAshyo.filter(item => {
    const itemDate = new Date(item.sana);
    return itemDate > thirtyDaysAgo;
  });
  
  db.ishlab_chiqarish = db.ishlab_chiqarish.filter(item => {
    const itemDate = new Date(item.sana);
    return itemDate > thirtyDaysAgo;
  });
  
  writeDatabase(db);
  console.log('✅ 30 kundan eski ma\'lumotlar tozalandi');
  return db;
}

function createBackup() {
  try {
    const db = readDatabase();
    const backupFile = path.join(__dirname, `../backups/backup-${Date.now()}.json`);
    
    const backupDir = path.join(__dirname, '../backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir);
    }
    
    fs.writeFileSync(backupFile, JSON.stringify(db, null, 2), 'utf8');
    console.log(`✅ Backup yaratildi: ${backupFile}`);
    return true;
  } catch (error) {
    console.error('Backup yaratishda xatolik:', error);
    return false;
  }
}

function addSotuv(sotuv) {
  const db = readDatabase();
  if (!db.sotuvlar) {
    db.sotuvlar = [];
  }
  db.sotuvlar.push(sotuv);
  
  if (db.ombor[sotuv.mahsulot] !== undefined) {
    db.ombor[sotuv.mahsulot] -= sotuv.miqdor;
  }
  
  writeDatabase(db);
  return db;
}

module.exports = {
  readDatabase,
  writeDatabase,
  addXomAshyo,
  addIshlab,
  addUser,
  deleteUser,
  updateUskunaHolat,
  getAllData,
  cleanOldData,
  createBackup,
  addSotuv
};
