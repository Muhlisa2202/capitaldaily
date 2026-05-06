const { body, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  next();
};

// Login validation
const loginValidation = [
  body('username')
    .trim()
    .notEmpty().withMessage('Foydalanuvchi nomi kiritilishi shart')
    .isLength({ min: 3, max: 50 }).withMessage('Foydalanuvchi nomi 3-50 belgi orasida bo\'lishi kerak'),
  body('password')
    .notEmpty().withMessage('Parol kiritilishi shart')
    .isLength({ min: 6 }).withMessage('Parol kamida 6 belgidan iborat bo\'lishi kerak')
];

// Register validation
const registerValidation = [
  body('fullname')
    .trim()
    .notEmpty().withMessage('To\'liq ism kiritilishi shart')
    .isLength({ min: 3, max: 100 }).withMessage('To\'liq ism 3-100 belgi orasida bo\'lishi kerak'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email kiritilishi shart')
    .isEmail().withMessage('Email formati noto\'g\'ri')
    .normalizeEmail(),
  body('username')
    .trim()
    .notEmpty().withMessage('Foydalanuvchi nomi kiritilishi shart')
    .isLength({ min: 3, max: 50 }).withMessage('Foydalanuvchi nomi 3-50 belgi orasida bo\'lishi kerak')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Foydalanuvchi nomida faqat harflar, raqamlar va _ bo\'lishi mumkin'),
  body('password')
    .notEmpty().withMessage('Parol kiritilishi shart')
    .isLength({ min: 8 }).withMessage('Parol kamida 8 belgidan iborat bo\'lishi kerak')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Parol kamida 1 ta kichik harf, 1 ta katta harf va 1 ta raqam bo\'lishi kerak')
];

// Xom ashyo validation
const xomAshyoValidation = [
  body('fermer')
    .trim()
    .notEmpty().withMessage('Fermer nomi kiritilishi shart')
    .isLength({ min: 2, max: 100 }).withMessage('Fermer nomi 2-100 belgi orasida bo\'lishi kerak'),
  body('miqdor')
    .notEmpty().withMessage('Miqdor kiritilishi shart')
    .isFloat({ min: 0.1, max: 100000 }).withMessage('Miqdor 0.1 dan 100,000 gacha bo\'lishi kerak'),
  body('yoglilik')
    .notEmpty().withMessage('Yog\'lilik kiritilishi shart')
    .isFloat({ min: 0.1, max: 10 }).withMessage('Yog\'lilik 0.1% dan 10% gacha bo\'lishi kerak'),
  body('sifat')
    .notEmpty().withMessage('Sifat tanlanishi shart')
    .isIn(['A\'lo', 'Yaxshi', 'O\'rtacha']).withMessage('Sifat noto\'g\'ri tanlangan'),
  body('narx')
    .notEmpty().withMessage('Narx kiritilishi shart')
    .isFloat({ min: 100, max: 50000 }).withMessage('Narx 100 dan 50,000 gacha bo\'lishi kerak')
];

// Ishlab chiqarish validation
const ishlabChiqarishValidation = [
  body('mahsulot')
    .notEmpty().withMessage('Mahsulot tanlanishi shart')
    .isIn(['yogurt', 'qatiq', 'pishloq', 'qaymoq']).withMessage('Mahsulot noto\'g\'ri tanlangan'),
  body('miqdor')
    .notEmpty().withMessage('Miqdor kiritilishi shart')
    .isFloat({ min: 1, max: 10000 }).withMessage('Miqdor 1 dan 10,000 gacha bo\'lishi kerak'),
  body('sutKerak')
    .notEmpty().withMessage('Sut miqdori kiritilishi shart')
    .isFloat({ min: 1, max: 100000 }).withMessage('Sut miqdori 1 dan 100,000 gacha bo\'lishi kerak')
];

// Sotuv validation
const sotuvValidation = [
  body('mijoz')
    .trim()
    .notEmpty().withMessage('Mijoz tanlanishi shart')
    .isLength({ min: 2, max: 100 }).withMessage('Mijoz nomi 2-100 belgi orasida bo\'lishi kerak'),
  body('mahsulot')
    .notEmpty().withMessage('Mahsulot tanlanishi shart')
    .isIn(['yogurt', 'qatiq', 'pishloq', 'qaymoq']).withMessage('Mahsulot noto\'g\'ri tanlangan'),
  body('miqdor')
    .notEmpty().withMessage('Miqdor kiritilishi shart')
    .isFloat({ min: 1, max: 10000 }).withMessage('Miqdor 1 dan 10,000 gacha bo\'lishi kerak'),
  body('narx')
    .notEmpty().withMessage('Narx kiritilishi shart')
    .isFloat({ min: 100, max: 100000 }).withMessage('Narx 100 dan 100,000 gacha bo\'lishi kerak')
];

// Mijoz validation
const mijozValidation = [
  body('nomi')
    .trim()
    .notEmpty().withMessage('Mijoz nomi kiritilishi shart')
    .isLength({ min: 2, max: 100 }).withMessage('Mijoz nomi 2-100 belgi orasida bo\'lishi kerak'),
  body('turi')
    .notEmpty().withMessage('Mijoz turi tanlanishi shart')
    .isIn(['Do\'kon', 'Restoran', 'Boshqa']).withMessage('Mijoz turi noto\'g\'ri tanlangan'),
  body('telefon')
    .trim()
    .notEmpty().withMessage('Telefon raqam kiritilishi shart')
    .matches(/^\+998\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$/).withMessage('Telefon raqam formati: +998 XX XXX XX XX'),
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Email formati noto\'g\'ri')
    .normalizeEmail(),
  body('manzil')
    .trim()
    .notEmpty().withMessage('Manzil kiritilishi shart')
    .isLength({ min: 5, max: 200 }).withMessage('Manzil 5-200 belgi orasida bo\'lishi kerak')
];

module.exports = {
  validate,
  loginValidation,
  registerValidation,
  xomAshyoValidation,
  ishlabChiqarishValidation,
  sotuvValidation,
  mijozValidation
};
