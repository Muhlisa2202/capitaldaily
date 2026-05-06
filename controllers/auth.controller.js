const db = require('../utils/database');
const authService = require('../services/auth.service');
const emailService = require('../services/email.service');
const { logger } = require('../utils/logger');

let data = db.getAllData();
let users = data.users;

class AuthController {
  // GET /login
  getLogin(req, res) {
    res.render('login', { error: null });
  }

  // POST /login
  async postLogin(req, res) {
    try {
      const { username, password } = req.body;
      
      // Input validation
      if (!username || !password) {
        logger.warn(`Login attempt with missing credentials from IP: ${req.ip}`);
        return res.render('login', { error: 'Foydalanuvchi nomi va parol kiritilishi shart!' });
      }
      
      const user = users.find(u => u.username === username);
      
      if (!user) {
        logger.warn(`Login attempt with non-existent username: ${username} from IP: ${req.ip}`);
        return res.render('login', { error: 'Foydalanuvchi nomi yoki parol noto\'g\'ri!' });
      }
      
      const isValidPassword = await authService.comparePassword(password, user.password);
      
      if (!isValidPassword) {
        logger.warn(`Failed login attempt for user: ${username} from IP: ${req.ip}`);
        return res.render('login', { error: 'Foydalanuvchi nomi yoki parol noto\'g\'ri!' });
      }
      
      req.session.userId = user.id;
      req.session.user = authService.createUserSession(user);
      
      logger.info(`User logged in successfully: ${username} from IP: ${req.ip}`);
      res.redirect('/');
    } catch (error) {
      logger.error('Login error:', error);
      res.render('login', { error: 'Tizimda xatolik yuz berdi. Qayta urinib ko\'ring.' });
    }
  }

  // GET /register
  getRegister(req, res) {
    res.render('register', { error: null, success: null });
  }

  // POST /register
  async postRegister(req, res) {
    try {
      const { fullname, email, username, password } = req.body;
      
      // Input validation
      if (!fullname || !email || !username || !password) {
        return res.render('register', { 
          error: 'Barcha maydonlar to\'ldirilishi shart!',
          success: null 
        });
      }
      
      // Password strength check
      const passwordValidation = authService.validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        return res.render('register', { 
          error: passwordValidation.errors.join(', '),
          success: null 
        });
      }
      
      // Email validation
      if (!authService.validateEmail(email)) {
        return res.render('register', { 
          error: 'Email formati noto\'g\'ri!',
          success: null 
        });
      }
      
      // Check existing user
      const existingUser = users.find(u => u.username === username || u.email === email);
      
      if (existingUser) {
        logger.warn(`Registration attempt with existing username/email: ${username}/${email}`);
        return res.render('register', { 
          error: 'Bu foydalanuvchi nomi yoki email allaqachon mavjud!',
          success: null 
        });
      }
      
      // Create new user
      const hashedPassword = await authService.hashPassword(password);
      const newUser = {
        id: users.length + 1,
        fullname: authService.sanitizeInput(fullname),
        email: authService.sanitizeInput(email),
        username: authService.sanitizeInput(username),
        password: hashedPassword,
        role: 'user'
      };
      
      users.push(newUser);
      
      // Send welcome email
      const loginUrl = `http://localhost:${process.env.PORT || 3001}/login`;
      await emailService.sendWelcomeEmail(newUser, loginUrl);
      
      logger.info(`New user registered: ${username}`);
      res.render('register', { 
        error: null,
        success: 'Ro\'yxatdan muvaffaqiyatli o\'tdingiz! Endi tizimga kirishingiz mumkin.' 
      });
    } catch (error) {
      logger.error('Registration error:', error);
      res.render('register', { 
        error: 'Tizimda xatolik yuz berdi. Qayta urinib ko\'ring.',
        success: null 
      });
    }
  }

  // GET /logout
  logout(req, res) {
    const username = req.session?.user?.username || 'Unknown';
    req.session.destroy((err) => {
      if (err) {
        logger.error('Session destroy error:', err);
      }
      logger.info(`User logged out: ${username}`);
      res.redirect('/login');
    });
  }
}

module.exports = new AuthController();
