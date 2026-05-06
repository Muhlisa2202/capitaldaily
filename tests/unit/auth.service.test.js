const authService = require('../../services/auth.service');

describe('AuthService', () => {
  describe('validatePasswordStrength', () => {
    test('should accept strong password', () => {
      const result = authService.validatePasswordStrength('Test1234');
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should reject short password', () => {
      const result = authService.validatePasswordStrength('Test12');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parol kamida 8 belgidan iborat bo\'lishi kerak');
    });

    test('should reject password without lowercase', () => {
      const result = authService.validatePasswordStrength('TEST1234');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parol kamida 1 ta kichik harf bo\'lishi kerak');
    });

    test('should reject password without uppercase', () => {
      const result = authService.validatePasswordStrength('test1234');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parol kamida 1 ta katta harf bo\'lishi kerak');
    });

    test('should reject password without number', () => {
      const result = authService.validatePasswordStrength('TestTest');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Parol kamida 1 ta raqam bo\'lishi kerak');
    });
  });

  describe('validateEmail', () => {
    test('should accept valid email', () => {
      expect(authService.validateEmail('test@example.com')).toBe(true);
      expect(authService.validateEmail('user.name@domain.co.uk')).toBe(true);
    });

    test('should reject invalid email', () => {
      expect(authService.validateEmail('invalid')).toBe(false);
      expect(authService.validateEmail('test@')).toBe(false);
      expect(authService.validateEmail('@example.com')).toBe(false);
      expect(authService.validateEmail('test@.com')).toBe(false);
    });
  });

  describe('validatePhone', () => {
    test('should accept valid Uzbek phone number', () => {
      expect(authService.validatePhone('+998 90 123 45 67')).toBe(true);
      expect(authService.validatePhone('+998901234567')).toBe(true);
    });

    test('should reject invalid phone number', () => {
      expect(authService.validatePhone('123456789')).toBe(false);
      expect(authService.validatePhone('+998 90 123')).toBe(false);
      expect(authService.validatePhone('+999 90 123 45 67')).toBe(false);
    });
  });

  describe('sanitizeInput', () => {
    test('should trim whitespace', () => {
      expect(authService.sanitizeInput('  test  ')).toBe('test');
    });

    test('should remove dangerous characters', () => {
      expect(authService.sanitizeInput('test<script>')).toBe('testscript');
      expect(authService.sanitizeInput('test>alert')).toBe('testalert');
    });

    test('should handle non-string input', () => {
      expect(authService.sanitizeInput(123)).toBe(123);
      expect(authService.sanitizeInput(null)).toBe(null);
    });
  });

  describe('hashPassword and comparePassword', () => {
    test('should hash password and verify correctly', async () => {
      const password = 'Test1234';
      const hashed = await authService.hashPassword(password);
      
      expect(hashed).not.toBe(password);
      expect(hashed.length).toBeGreaterThan(20);
      
      const isValid = await authService.comparePassword(password, hashed);
      expect(isValid).toBe(true);
    });

    test('should reject wrong password', async () => {
      const password = 'Test1234';
      const hashed = await authService.hashPassword(password);
      
      const isValid = await authService.comparePassword('WrongPass123', hashed);
      expect(isValid).toBe(false);
    });
  });

  describe('createUserSession', () => {
    test('should create session object without password', () => {
      const user = {
        id: 1,
        fullname: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'hashedpassword',
        role: 'user'
      };

      const session = authService.createUserSession(user);

      expect(session).toHaveProperty('id', 1);
      expect(session).toHaveProperty('fullname', 'Test User');
      expect(session).toHaveProperty('username', 'testuser');
      expect(session).toHaveProperty('email', 'test@example.com');
      expect(session).toHaveProperty('role', 'user');
      expect(session).not.toHaveProperty('password');
    });
  });
});
