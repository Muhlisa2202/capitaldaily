const bcrypt = require('bcryptjs');
const { logger } = require('../utils/logger');

class AuthService {
  constructor() {
    this.bcryptRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
  }

  async hashPassword(password) {
    try {
      return await bcrypt.hash(password, this.bcryptRounds);
    } catch (error) {
      logger.error('Password hashing error:', error);
      throw new Error('Parolni shifrlashda xatolik');
    }
  }

  async comparePassword(password, hashedPassword) {
    try {
      return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
      logger.error('Password comparison error:', error);
      throw new Error('Parolni tekshirishda xatolik');
    }
  }

  validatePasswordStrength(password) {
    const errors = [];

    if (password.length < 8) {
      errors.push('Parol kamida 8 belgidan iborat bo\'lishi kerak');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Parol kamida 1 ta kichik harf bo\'lishi kerak');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Parol kamida 1 ta katta harf bo\'lishi kerak');
    }

    if (!/\d/.test(password)) {
      errors.push('Parol kamida 1 ta raqam bo\'lishi kerak');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePhone(phone) {
    const phoneRegex = /^\+998\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$/;
    return phoneRegex.test(phone);
  }

  sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    return input.trim().replace(/[<>]/g, '');
  }

  createUserSession(user) {
    return {
      id: user.id,
      fullname: user.fullname,
      username: user.username,
      email: user.email,
      role: user.role
    };
  }
}

module.exports = new AuthService();
