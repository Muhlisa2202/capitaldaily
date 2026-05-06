require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const db = require('./utils/database');
const realtime = require('./utils/realtime');
const { logger, requestLogger } = require('./utils/logger');
const { notFound, errorHandler, asyncHandler } = require('./middleware/errorHandler');
const { generalLimiter, loginLimiter, apiLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(mongoSanitize());
app.use(requestLogger);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use('/api/', apiLimiter);
app.use(generalLimiter);

app.use(session({
  secret: process.env.SESSION_SECRET || 'kapital-dairy-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
}));

const { isAuthenticated, isNotAuthenticated, isAdmin, isManager, isAdminOrManager } = require('./middleware/auth');

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

let data = db.getAllData();
let users = data.users;

if (users.length === 0) {
  const adminUser = {
    id: 1,
    fullname: 'Admin User',
    email: 'admin@kapitaldairy.uz',
    username: 'admin',
    password: bcrypt.hashSync('admin123', parseInt(process.env.BCRYPT_ROUNDS) || 10),
    role: 'admin'
  };
  data = db.addUser(adminUser);
  users = data.users;
  logger.info('Admin user created successfully');
}

setInterval(() => {
  db.cleanOldData();
  data = db.getAllData();
}, 24 * 60 * 60 * 1000);

setInterval(() => {
  db.createBackup();
}, 6 * 60 * 60 * 1000);

app.get('/', isAuthenticated, (req, res) => {
  if (req.session.user.role === 'admin') {
    return res.redirect('/xom-ashyo');
  }
  
  const statistika = realtime.getRealStatistika();
  res.render('dashboard', { data, statistika, user: req.session.user });
});

// Login sahifasi
app.get('/login', isNotAuthenticated, (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    logger.warn(`Login attempt with missing credentials from IP: ${req.ip}`);
    return res.render('login', { error: 'Foydalanuvchi nomi va parol kiritilishi shart!' });
  }
  
  const user = users.find(u => u.username === username);
  
  if (!user) {
    logger.warn(`Login attempt with non-existent username: ${username} from IP: ${req.ip}`);
    return res.render('login', { error: 'Foydalanuvchi nomi yoki parol noto\'g\'ri!' });
  }
  
  const isValidPassword = await bcrypt.compare(password, user.password);
  
  if (!isValidPassword) {
    logger.warn(`Failed login attempt for user: ${username} from IP: ${req.ip}`);
    return res.render('login', { error: 'Foydalanuvchi nomi yoki parol noto\'g\'ri!' });
  }
  
  req.session.userId = user.id;
  req.session.user = {
    id: user.id,
    fullname: user.fullname,
    username: user.username,
    email: user.email,
    role: user.role
  };
  
  logger.info(`User logged in successfully: ${username} from IP: ${req.ip}`);
  res.redirect('/');
}));

// Register sahifasi
app.get('/register', isNotAuthenticated, (req, res) => {
  res.render('register', { error: null, success: null });
});

app.post('/register', asyncHandler(async (req, res) => {
  const { fullname, email, username, password } = req.body;
  
  if (!fullname || !email || !username || !password) {
    return res.render('register', { 
      error: 'Barcha maydonlar to\'ldirilishi shart!',
      success: null 
    });
  }
  
  if (password.length < 8) {
    return res.render('register', { 
      error: 'Parol kamida 8 belgidan iborat bo\'lishi kerak!',
      success: null 
    });
  }
  
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    return res.render('register', { 
      error: 'Parol kamida 1 ta kichik harf, 1 ta katta harf va 1 ta raqam bo\'lishi kerak!',
      success: null 
    });
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.render('register', { 
      error: 'Email formati noto\'g\'ri!',
      success: null 
    });
  }
  
  const existingUser = users.find(u => u.username === username || u.email === email);
  
  if (existingUser) {
    logger.warn(`Registration attempt with existing username/email: ${username}/${email}`);
    return res.render('register', { 
      error: 'Bu foydalanuvchi nomi yoki email allaqachon mavjud!',
      success: null 
    });
  }
  
  const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 10);
  const newUser = {
    id: users.length + 1,
    fullname,
    email,
    username,
    password: hashedPassword,
    role: 'user'
  };
  
  users.push(newUser);
  
  try {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      await transporter.sendMail({
        from: 'Kapital Dairy <noreply@kapitaldairy.uz>',
        to: email,
        subject: 'Xush kelibsiz - Kapital Dairy',
        html: `
          <h2>Assalomu alaykum, ${fullname}!</h2>
          <p>Kapital Dairy tizimiga muvaffaqiyatli ro'yxatdan o'tdingiz.</p>
          <p><strong>Foydalanuvchi nomi:</strong> ${username}</p>
          <p>Tizimga kirish uchun: <a href="http://localhost:${PORT}/login">Bu yerga bosing</a></p>
        `
      });
      logger.info(`Registration email sent to: ${email}`);
    }
  } catch (error) {
    logger.error('Email yuborishda xatolik:', error);
  }
  
  logger.info(`New user registered: ${username}`);
  res.render('register', { 
    error: null,
    success: 'Ro\'yxatdan muvaffaqiyatli o\'tdingiz! Endi tizimga kirishingiz mumkin.' 
  });
}));

// Logout
app.get('/logout', (req, res) => {
  const username = req.session?.user?.username || 'Unknown';
  req.session.destroy((err) => {
    if (err) {
      logger.error('Session destroy error:', err);
    }
    logger.info(`User logged out: ${username}`);
    res.redirect('/login');
  });
});

// Foydalanuvchilar sahifasi (faqat manager)
app.get('/foydalanuvchilar', isAuthenticated, isManager, (req, res) => {
  res.render('foydalanuvchilar', { 
    users: users,
    user: req.session.user,
    error: null,
    success: null
  });
});

app.post('/foydalanuvchilar/qoshish', isAuthenticated, isManager, async (req, res) => {
  const { fullname, email, username, password, role } = req.body;
  
  const existingUser = users.find(u => u.username === username || u.email === email);
  
  if (existingUser) {
    return res.render('foydalanuvchilar', { 
      users: users,
      user: req.session.user,
      error: 'Bu foydalanuvchi nomi yoki email allaqachon mavjud!',
      success: null
    });
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: users.length + 1,
    fullname,
    email,
    username,
    password: hashedPassword,
    role: role || 'user'
  };
  
  data = db.addUser(newUser);
  users = data.users;
  
  try {
    await transporter.sendMail({
      from: 'Kapital Dairy <noreply@kapitaldairy.uz>',
      to: email,
      subject: 'Sizga yangi hisob yaratildi - Kapital Dairy',
      html: `
        <h2>Assalomu alaykum, ${fullname}!</h2>
        <p>Sizga Kapital Dairy tizimida yangi hisob yaratildi.</p>
        <p><strong>Foydalanuvchi nomi:</strong> ${username}</p>
        <p><strong>Parol:</strong> ${password}</p>
        <p><strong>Rol:</strong> ${role}</p>
        <p>Tizimga kirish uchun: <a href="http://localhost:3001/login">Bu yerga bosing</a></p>
        <p><em>Xavfsizlik uchun parolni o'zgartirishni tavsiya qilamiz.</em></p>
      `
    });
  } catch (error) {
    console.log('Email yuborishda xatolik:', error.message);
  }
  
  res.render('foydalanuvchilar', { 
    users: users,
    user: req.session.user,
    error: null,
    success: `Foydalanuvchi muvaffaqiyatli qo'shildi! Login: ${username}, Parol: ${password}`
  });
});

app.post('/foydalanuvchilar/o\'chirish/:id', isAuthenticated, isManager, (req, res) => {
  const userId = parseInt(req.params.id);
  
  if (userId === req.session.user.id) {
    return res.render('foydalanuvchilar', { 
      users: users,
      user: req.session.user,
      error: 'O\'zingizni o\'chira olmaysiz!',
      success: null
    });
  }
  
  data = db.deleteUser(userId);
  users = data.users;
  
  res.render('foydalanuvchilar', { 
    users: users,
    user: req.session.user,
    error: null,
    success: 'Foydalanuvchi muvaffaqiyatli o\'chirildi!'
  });
});

// Xom ashyo sahifasi
app.get('/xom-ashyo', isAuthenticated, (req, res) => {
  res.render('xom-ashyo', { 
    xomAshyo: data.xomAshyo,
    user: req.session.user
  });
});

app.post('/xom-ashyo/qoshish', isAuthenticated, async (req, res) => {
  const yangi = {
    id: Date.now(),
    sana: new Date().toLocaleString('uz-UZ'),
    fermer: req.body.fermer,
    miqdor: parseFloat(req.body.miqdor),
    yoglilik: parseFloat(req.body.yoglilik),
    sifat: req.body.sifat,
    narx: parseFloat(req.body.narx)
  };
  
  data = db.addXomAshyo(yangi);
  
  try {
    const user = req.session.user;
    await transporter.sendMail({
      from: 'Kapital Dairy <noreply@kapitaldairy.uz>',
      to: user.email,
      subject: 'Yangi xom ashyo qabul qilindi',
      html: `
        <h2>Yangi xom ashyo qabul qilindi</h2>
        <p><strong>Fermer:</strong> ${yangi.fermer}</p>
        <p><strong>Miqdor:</strong> ${yangi.miqdor} L</p>
        <p><strong>Yog'lilik:</strong> ${yangi.yoglilik}%</p>
        <p><strong>Sifat:</strong> ${yangi.sifat}</p>
        <p><strong>Narx:</strong> ${yangi.narx.toLocaleString()} so'm</p>
        <p><strong>Jami:</strong> ${(yangi.miqdor * yangi.narx).toLocaleString()} so'm</p>
      `
    });
  } catch (error) {
    console.log('Email yuborishda xatolik:', error.message);
  }
  
  res.redirect('/xom-ashyo');
});

// Ishlab chiqarish sahifasi
app.get('/ishlab-chiqarish', isAuthenticated, (req, res) => {
  res.render('ishlab-chiqarish', { 
    ishlab_chiqarish: data.ishlab_chiqarish,
    ombor: data.ombor,
    user: req.session.user
  });
});

// Mahsulot ishlab chiqarish
app.post('/ishlab-chiqarish/qoshish', isAuthenticated, (req, res) => {
  const mahsulot = req.body.mahsulot;
  const miqdor = parseFloat(req.body.miqdor);
  const sutKerak = parseFloat(req.body.sutKerak);

  if (data.ombor.sut >= sutKerak) {
    const yangi = {
      id: Date.now(),
      sana: new Date().toLocaleString('uz-UZ'),
      mahsulot: mahsulot,
      miqdor: miqdor,
      sutIshlatildi: sutKerak,
      holat: 'Tayyor'
    };
    
    // Ma'lumotlar bazasiga saqlash
    data = db.addIshlab(yangi);
    
    res.json({ success: true, message: 'Mahsulot muvaffaqiyatli ishlab chiqarildi!' });
  } else {
    res.json({ success: false, message: 'Yetarli sut yo\'q!' });
  }
});

// Uskunalar sahifasi
app.get('/uskunalar', isAuthenticated, (req, res) => {
  res.render('uskunalar', { 
    uskunalar: data.uskunalar,
    user: req.session.user
  });
});

// Uskuna holatini o'zgartirish
app.post('/uskunalar/holat/:id', isAuthenticated, (req, res) => {
  data = db.updateUskunaHolat(req.params.id, req.body.holat);
  res.redirect('/uskunalar');
});

app.get('/hisobotlar', isAuthenticated, (req, res) => {
  const davr = req.query.davr || 'bugun';
  const statistika = realtime.getRealStatistika();
  const hisobot = hisoblashHisobot(davr);
  res.render('hisobotlar', { 
    data, 
    statistika, 
    hisobot, 
    davr,
    user: req.session.user
  });
});

// Mijozlar sahifasi
app.get('/mijozlar', isAuthenticated, (req, res) => {
  res.render('mijozlar', { 
    mijozlar: data.mijozlar || [],
    user: req.session.user
  });
});

// Mijoz qo'shish
app.post('/mijozlar/qoshish', isAuthenticated, (req, res) => {
  const { nomi, turi, telefon, email, manzil } = req.body;
  
  const yangiMijoz = {
    id: (data.mijozlar || []).length + 1,
    nomi,
    turi,
    telefon,
    email,
    manzil,
    qarz: 0,
    jamiSotuvlar: 0,
    oxirgiSotuv: new Date().toLocaleDateString('uz-UZ')
  };
  
  if (!data.mijozlar) {
    data.mijozlar = [];
  }
  
  data.mijozlar.push(yangiMijoz);
  db.writeDatabase(data);
  
  res.json({ 
    success: true, 
    message: 'Mijoz muvaffaqiyatli qo\'shildi!' 
  });
});

app.post('/mijozlar/tahrirlash/:id', isAuthenticated, (req, res) => {
  const mijozId = parseInt(req.params.id);
  const { nomi, turi, telefon, email, manzil } = req.body;
  
  if (!data.mijozlar) {
    return res.json({ 
      success: false, 
      message: 'Mijozlar ro\'yxati topilmadi!' 
    });
  }
  
  const mijozIndex = data.mijozlar.findIndex(m => m.id === mijozId);
  
  if (mijozIndex === -1) {
    return res.json({ 
      success: false, 
      message: 'Mijoz topilmadi!' 
    });
  }
  
  data.mijozlar[mijozIndex] = {
    ...data.mijozlar[mijozIndex],
    nomi,
    turi,
    telefon,
    email,
    manzil
  };
  
  db.writeDatabase(data);
  
  res.json({ 
    success: true, 
    message: 'Mijoz ma\'lumotlari muvaffaqiyatli yangilandi!' 
  });
});

app.post('/mijozlar/o\'chirish/:id', isAuthenticated, (req, res) => {
  const mijozId = parseInt(req.params.id);
  
  if (!data.mijozlar) {
    return res.json({ 
      success: false, 
      message: 'Mijozlar ro\'yxati topilmadi!' 
    });
  }
  
  const mijozIndex = data.mijozlar.findIndex(m => m.id === mijozId);
  
  if (mijozIndex === -1) {
    return res.json({ 
      success: false, 
      message: 'Mijoz topilmadi!' 
    });
  }
  
  data.mijozlar.splice(mijozIndex, 1);
  db.writeDatabase(data);
  
  res.json({ 
    success: true, 
    message: 'Mijoz muvaffaqiyatli o\'chirildi!' 
  });
});

app.get('/mijozlar/:id/sotuvlar', isAuthenticated, (req, res) => {
  const mijozId = parseInt(req.params.id);
  
  if (!data.mijozlar) {
    return res.status(404).send('Mijozlar ro\'yxati topilmadi!');
  }
  
  const mijoz = data.mijozlar.find(m => m.id === mijozId);
  
  if (!mijoz) {
    return res.status(404).send('Mijoz topilmadi!');
  }
  
  const mijozSotuvlari = (data.sotuvlar || []).filter(s => s.mijoz === mijoz.nomi);
  
  const statistika = {
    jamiSotuvlar: mijozSotuvlari.length,
    jamiSumma: mijozSotuvlari.reduce((sum, s) => sum + s.jami, 0),
    jamiFoyda: mijozSotuvlari.reduce((sum, s) => sum + (s.foyda || 0), 0),
    oxirgiSotuv: mijozSotuvlari.length > 0 ? mijozSotuvlari[mijozSotuvlari.length - 1].sana : 'Yo\'q'
  };
  
  res.render('mijoz-sotuvlar', { 
    mijoz,
    sotuvlar: mijozSotuvlari.reverse(),
    statistika,
    user: req.session.user
  });
});

// Grafiklar sahifasi
app.get('/grafiklar', isAuthenticated, (req, res) => {
  const chartData = tayyorChartData();
  res.render('grafiklar', { 
    chartData, 
    data,
    user: req.session.user
  });
});

// Sotuvlar sahifasi
app.get('/sotuvlar', isAuthenticated, (req, res) => {
  res.render('sotuvlar', { 
    sotuvlar: data.sotuvlar || [],
    ombor: data.ombor,
    mijozlar: data.mijozlar || [],
    user: req.session.user
  });
});

app.post('/sotuvlar/qoshish', isAuthenticated, (req, res) => {
  const { mijoz, mahsulot, miqdor, narx } = req.body;
  const miqdorNum = parseFloat(miqdor);
  const narxNum = parseFloat(narx);
  
  if (data.ombor[mahsulot] < miqdorNum) {
    return res.json({ 
      success: false, 
      message: 'Omborda yetarli mahsulot yo\'q!' 
    });
  }
  
  const tanNarx = data.mahsulot_narxlari[mahsulot].ishlab_chiqarish;
  const foyda = (narxNum - tanNarx) * miqdorNum;
  
  const yangiSotuv = {
    id: Date.now(),
    sana: new Date().toLocaleString('uz-UZ'),
    mijoz: mijoz,
    mahsulot: mahsulot,
    miqdor: miqdorNum,
    narx: narxNum,
    tanNarx: tanNarx,
    jami: miqdorNum * narxNum,
    foyda: foyda,
    tolov_turi: 'Naqd',
    holat: 'faol'
  };
  
  data = db.addSotuv(yangiSotuv);
  
  if (data.mijozlar) {
    const mijozObj = data.mijozlar.find(m => m.nomi === mijoz);
    if (mijozObj) {
      mijozObj.jamiSotuvlar += yangiSotuv.jami;
      mijozObj.oxirgiSotuv = new Date().toLocaleDateString('uz-UZ');
      db.writeDatabase(data);
    }
  }
  
  res.json({ 
    success: true, 
    message: 'Sotuv muvaffaqiyatli qo\'shildi!' 
  });
});

app.post('/sotuvlar/qaytarish/:id', isAuthenticated, (req, res) => {
  const sotuvId = parseInt(req.params.id);
  
  const sotuvIndex = data.sotuvlar.findIndex(s => s.id === sotuvId);
  
  if (sotuvIndex === -1) {
    return res.json({ 
      success: false, 
      message: 'Sotuv topilmadi!' 
    });
  }
  
  const sotuv = data.sotuvlar[sotuvIndex];
  
  if (sotuv.holat === 'qaytarildi') {
    return res.json({ 
      success: false, 
      message: 'Bu sotuv allaqachon qaytarilgan!' 
    });
  }
  
  data.ombor[sotuv.mahsulot] += sotuv.miqdor;
  
  data.sotuvlar[sotuvIndex].holat = 'qaytarildi';
  data.sotuvlar[sotuvIndex].qaytarilgan_sana = new Date().toLocaleString('uz-UZ');
  data.sotuvlar[sotuvIndex].foyda = 0;
  
  if (data.mijozlar) {
    const mijozObj = data.mijozlar.find(m => m.nomi === sotuv.mijoz);
    if (mijozObj) {
      mijozObj.jamiSotuvlar -= sotuv.jami;
      if (mijozObj.jamiSotuvlar < 0) mijozObj.jamiSotuvlar = 0;
      db.writeDatabase(data);
    }
  }
  
  db.writeDatabase(data);
  
  logger.info(`Sotuv qaytarildi: ID ${sotuvId}, Mahsulot: ${sotuv.mahsulot}, Miqdor: ${sotuv.miqdor}`);
  
  res.json({ 
    success: true, 
    message: `Sotuv muvaffaqiyatli qaytarildi! ${sotuv.miqdor} dona ${sotuv.mahsulot} omborga qaytdi.` 
  });
});

// PDF hisobot yuklab olish
app.get('/hisobot/pdf', isAuthenticated, (req, res) => {
  const doc = new PDFDocument();
  const filename = `hisobot-${Date.now()}.pdf`;
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  
  doc.pipe(res);
  
  // PDF mazmuni
  doc.fontSize(20).text('Kapital Dairy - Hisobot', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Sana: ${new Date().toLocaleDateString('uz-UZ')}`);
  doc.moveDown();
  
  // Statistika
  const statistika = hisoblashStatistika();
  doc.fontSize(16).text('Umumiy Ko\'rsatkichlar:');
  doc.fontSize(12);
  doc.text(`Bugungi xom ashyo: ${statistika.bugungiXomAshyo} L`);
  doc.text(`Bugungi ishlab chiqarish: ${statistika.bugungiIshlab} ta`);
  doc.text(`Ombordagi sut: ${statistika.omborSut} L`);
  doc.moveDown();
  
  // Xom ashyo
  doc.fontSize(16).text('Xom Ashyo:');
  doc.fontSize(10);
  data.xomAshyo.slice(-10).forEach(item => {
    doc.text(`${item.sana} - ${item.fermer}: ${item.miqdor}L (${item.narx} so'm/L)`);
  });
  
  doc.end();
});

// API - real vaqt ma'lumotlari
app.get('/api/statistika', (req, res) => {
  res.json(realtime.getRealStatistika());
});

function hisoblashStatistika() {
  return realtime.getRealStatistika();
}

function hisoblashHisobot(davr = 'bugun') {
  const bugun = new Date();
  
  let filteredSotuvlar = data.sotuvlar || [];
  let filteredXomAshyo = data.xomAshyo || [];
  let davrNomi = 'Bugun';
  
  if (davr === 'bugun') {
    const bugunStr = bugun.toLocaleDateString('uz-UZ');
    filteredSotuvlar = filteredSotuvlar.filter(s => s.sana.includes(bugunStr));
    filteredXomAshyo = filteredXomAshyo.filter(x => x.sana.includes(bugunStr));
    davrNomi = 'Bugun';
  } else if (davr === 'hafta') {
    const haftaOldin = new Date(bugun);
    haftaOldin.setDate(bugun.getDate() - 7);
    filteredSotuvlar = filteredSotuvlar.filter(s => {
      const sanaParts = s.sana.split(',')[0].split('/');
      const sotuvDate = new Date(sanaParts[2], sanaParts[1] - 1, sanaParts[0]);
      return sotuvDate >= haftaOldin && sotuvDate <= bugun;
    });
    filteredXomAshyo = filteredXomAshyo.filter(x => {
      const sanaParts = x.sana.split(',')[0].split('/');
      const xomDate = new Date(sanaParts[2], sanaParts[1] - 1, sanaParts[0]);
      return xomDate >= haftaOldin && xomDate <= bugun;
    });
    davrNomi = 'Bu Hafta';
  } else if (davr === 'oy') {
    const buOy = bugun.getMonth();
    const buYil = bugun.getFullYear();
    filteredSotuvlar = filteredSotuvlar.filter(s => {
      const sanaParts = s.sana.split(',')[0].split('/');
      const sotuvOy = parseInt(sanaParts[1]) - 1;
      const sotuvYil = parseInt(sanaParts[2]);
      return sotuvOy === buOy && sotuvYil === buYil;
    });
    filteredXomAshyo = filteredXomAshyo.filter(x => {
      const sanaParts = x.sana.split(',')[0].split('/');
      const xomOy = parseInt(sanaParts[1]) - 1;
      const xomYil = parseInt(sanaParts[2]);
      return xomOy === buOy && xomYil === buYil;
    });
    davrNomi = 'Bu Oy';
  } else if (davr === 'yil') {
    const buYil = bugun.getFullYear();
    filteredSotuvlar = filteredSotuvlar.filter(s => {
      const yil = parseInt(s.sana.split('/')[2].split(',')[0]);
      return yil === buYil;
    });
    filteredXomAshyo = filteredXomAshyo.filter(x => {
      const yil = parseInt(x.sana.split('/')[2].split(',')[0]);
      return yil === buYil;
    });
    davrNomi = 'Bu Yil';
  } else {
    davrNomi = 'Barcha Vaqt';
  }
  
  const jamiDaromad = filteredSotuvlar.reduce((sum, s) => sum + s.jami, 0);
  
  const jamiXarajat = filteredXomAshyo.reduce((sum, x) => sum + (x.miqdor * x.narx), 0);
  
  const sotilganXarajat = filteredSotuvlar.reduce((sum, s) => {
    const tanNarx = s.tanNarx || (data.mahsulot_narxlari && data.mahsulot_narxlari[s.mahsulot]?.ishlab_chiqarish || 0);
    return sum + (s.miqdor * tanNarx);
  }, 0);
  
  let omborQiymati = 0;
  let sutQiymati = 0;
  
  if (davr === 'hammasi') {
    omborQiymati = 
      (data.ombor.yogurt * (data.mahsulot_narxlari?.yogurt?.ishlab_chiqarish || 6000)) +
      (data.ombor.qatiq * (data.mahsulot_narxlari?.qatiq?.ishlab_chiqarish || 5500)) +
      (data.ombor.pishloq * (data.mahsulot_narxlari?.pishloq?.ishlab_chiqarish || 20000)) +
      (data.ombor.qaymoq * (data.mahsulot_narxlari?.qaymoq?.ishlab_chiqarish || 12000));
    
    sutQiymati = data.ombor.sut * 5000;
  }
  
  const jamiAktivlar = jamiDaromad + omborQiymati + sutQiymati;
  
  const sofFoyda = jamiDaromad - jamiXarajat;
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
}

function tayyorChartData() {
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
  
  const dokonlar = {};
  if (data.sotuvlar) {
    data.sotuvlar.forEach(sotuv => {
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
  
  const yillikHisobot = {};
  if (data.sotuvlar) {
    data.sotuvlar.forEach(sotuv => {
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
}

app.use(notFound);

app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🥛 Kapital Dairy tizimi ishga tushdi!`);
  logger.info(`📊 Lokal: http://localhost:${PORT}`);
  logger.info(`🌐 Tarmoq: http://192.168.1.100:${PORT}`);
  logger.info(`💡 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`\n💡 Telefondan kirish uchun yuqoridagi "Tarmoq" manzilini ishlating!`);
  logger.info(`   (192.168.1.100 o'rniga o'zingizning IP manzilingizni yozing)`);
});
