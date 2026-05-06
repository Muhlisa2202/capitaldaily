require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');

// Utils and middleware
const { logger, requestLogger } = require('./utils/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { generalLimiter, apiLimiter } = require('./middleware/rateLimiter');

// Routes
const routes = require('./routes');

// Database
const db = require('./utils/database');

const app = express();
const PORT = process.env.PORT || 3001;

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(mongoSanitize());
app.use(requestLogger);

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static('public'));

// Body parser
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Rate limiting
app.use('/api/', apiLimiter);
app.use(generalLimiter);

// Session middleware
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

// Initialize database
let data = db.getAllData();
let users = data.users;

// Create admin user if not exists
const bcrypt = require('bcryptjs');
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

// Mount all routes
app.use('/', routes);

// Legacy routes (to be refactored)
// TODO: Move these to separate route files
const { isAuthenticated } = require('./middleware/auth');
const { asyncHandler } = require('./middleware/errorHandler');
const emailService = require('./services/email.service');

// Xom ashyo routes
app.get('/xom-ashyo', isAuthenticated, (req, res) => {
  res.render('xom-ashyo', { 
    xomAshyo: data.xomAshyo,
    user: req.session.user
  });
});

app.post('/xom-ashyo/qoshish', isAuthenticated, asyncHandler(async (req, res) => {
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
  
  // Send email notification
  const user = req.session.user;
  await emailService.sendXomAshyoNotification(user.email, yangi);
  
  logger.info(`New xom ashyo added by ${user.username}: ${yangi.miqdor}L from ${yangi.fermer}`);
  res.redirect('/xom-ashyo');
}));

// Ishlab chiqarish routes
app.get('/ishlab-chiqarish', isAuthenticated, (req, res) => {
  res.render('ishlab-chiqarish', { 
    ishlab_chiqarish: data.ishlab_chiqarish,
    ombor: data.ombor,
    user: req.session.user
  });
});

app.post('/ishlab-chiqarish/qoshish', isAuthenticated, asyncHandler(async (req, res) => {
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
    
    data = db.addIshlab(yangi);
    logger.info(`Product manufactured: ${miqdor} ${mahsulot} by ${req.session.user.username}`);
    
    res.json({ success: true, message: 'Mahsulot muvaffaqiyatli ishlab chiqarildi!' });
  } else {
    res.json({ success: false, message: 'Yetarli sut yo\'q!' });
  }
}));

// Uskunalar routes
app.get('/uskunalar', isAuthenticated, (req, res) => {
  res.render('uskunalar', { 
    uskunalar: data.uskunalar,
    user: req.session.user
  });
});

app.post('/uskunalar/holat/:id', isAuthenticated, (req, res) => {
  data = db.updateUskunaHolat(req.params.id, req.body.holat);
  logger.info(`Equipment status updated: ID ${req.params.id} to ${req.body.holat}`);
  res.redirect('/uskunalar');
});

// Hisobotlar routes
const statisticsService = require('./services/statistics.service');

app.get('/hisobotlar', isAuthenticated, (req, res) => {
  const davr = req.query.davr || 'bugun';
  const statistika = statisticsService.calculateDashboardStats(data);
  const hisobot = statisticsService.calculateReportStats(data, davr);
  res.render('hisobotlar', { 
    data, 
    statistika, 
    hisobot, 
    davr,
    user: req.session.user
  });
});

// Mijozlar routes
app.get('/mijozlar', isAuthenticated, (req, res) => {
  res.render('mijozlar', { 
    mijozlar: data.mijozlar || [],
    user: req.session.user
  });
});

app.post('/mijozlar/qoshish', isAuthenticated, asyncHandler(async (req, res) => {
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
  
  logger.info(`New customer added: ${nomi} by ${req.session.user.username}`);
  res.json({ 
    success: true, 
    message: 'Mijoz muvaffaqiyatli qo\'shildi!' 
  });
}));

// Grafiklar routes
app.get('/grafiklar', isAuthenticated, (req, res) => {
  const chartData = statisticsService.prepareChartData(data);
  res.render('grafiklar', { 
    chartData, 
    data,
    user: req.session.user
  });
});

// Sotuvlar routes
app.get('/sotuvlar', isAuthenticated, (req, res) => {
  res.render('sotuvlar', { 
    sotuvlar: data.sotuvlar || [],
    ombor: data.ombor,
    mijozlar: data.mijozlar || [],
    user: req.session.user
  });
});

app.post('/sotuvlar/qoshish', isAuthenticated, asyncHandler(async (req, res) => {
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
    tolov_turi: 'Naqd'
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
  
  logger.info(`Sale recorded: ${miqdorNum} ${mahsulot} to ${mijoz} by ${req.session.user.username}`);
  res.json({ 
    success: true, 
    message: 'Sotuv muvaffaqiyatli qo\'shildi!' 
  });
}));

// Foydalanuvchilar routes (faqat manager)
const { isAuthenticated, isManager } = require('./middleware/auth');

app.get('/foydalanuvchilar', isAuthenticated, isManager, (req, res) => {
  res.render('foydalanuvchilar', { 
    users: users,
    user: req.session.user,
    error: null,
    success: null
  });
});

app.post('/foydalanuvchilar/qoshish', isAuthenticated, isManager, asyncHandler(async (req, res) => {
  const { fullname, email, username, password, role } = req.body;
  
  const existingUser = users.find(u => u.username === username || u.email === email);
  
  if (existingUser) {
    logger.warn(`Attempt to add existing user: ${username}`);
    return res.render('foydalanuvchilar', { 
      users: users,
      user: req.session.user,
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
    role: role || 'user'
  };
  
  data = db.addUser(newUser);
  users = data.users;
  
  // Send email
  const loginUrl = `http://localhost:${PORT}/login`;
  await emailService.sendNewUserEmail(newUser, password, loginUrl);
  
  logger.info(`New user added: ${username} with role ${role} by ${req.session.user.username}`);
  res.render('foydalanuvchilar', { 
    users: users,
    user: req.session.user,
    error: null,
    success: `Foydalanuvchi muvaffaqiyatli qo'shildi! Login: ${username}, Parol: ${password}`
  });
}));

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
  
  logger.info(`User deleted: ID ${userId} by ${req.session.user.username}`);
  res.render('foydalanuvchilar', { 
    users: users,
    user: req.session.user,
    error: null,
    success: 'Foydalanuvchi muvaffaqiyatli o\'chirildi!'
  });
});

// PDF hisobot
const PDFDocument = require('pdfkit');
app.get('/hisobot/pdf', isAuthenticated, (req, res) => {
  const doc = new PDFDocument();
  const filename = `hisobot-${Date.now()}.pdf`;
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  
  doc.pipe(res);
  
  doc.fontSize(20).text('Kapital Dairy - Hisobot', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Sana: ${new Date().toLocaleDateString('uz-UZ')}`);
  doc.moveDown();
  
  const statistika = statisticsService.calculateDashboardStats(data);
  doc.fontSize(16).text('Umumiy Ko\'rsatkichlar:');
  doc.fontSize(12);
  doc.text(`Bugungi xom ashyo: ${statistika.bugungiXomAshyo} L`);
  doc.text(`Bugungi ishlab chiqarish: ${statistika.bugungiIshlab} ta`);
  doc.text(`Ombordagi sut: ${statistika.omborSut} L`);
  doc.moveDown();
  
  doc.fontSize(16).text('Xom Ashyo:');
  doc.fontSize(10);
  data.xomAshyo.slice(-10).forEach(item => {
    doc.text(`${item.sana} - ${item.fermer}: ${item.miqdor}L (${item.narx} so'm/L)`);
  });
  
  doc.end();
  logger.info(`PDF report generated by ${req.session.user.username}`);
});

// Backup and cleanup intervals
setInterval(() => {
  db.cleanOldData();
  data = db.getAllData();
  logger.info('Old data cleaned');
}, 24 * 60 * 60 * 1000);

setInterval(() => {
  db.createBackup();
  logger.info('Backup created');
}, 6 * 60 * 60 * 1000);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🥛 Kapital Dairy tizimi ishga tushdi!`);
  logger.info(`📊 Lokal: http://localhost:${PORT}`);
  logger.info(`🌐 Tarmoq: http://192.168.1.100:${PORT}`);
  logger.info(`💡 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`\n💡 Telefondan kirish uchun yuqoridagi "Tarmoq" manzilini ishlating!`);
  logger.info(`   (192.168.1.100 o'rniga o'zingizning IP manzilingizni yozing)`);
});
