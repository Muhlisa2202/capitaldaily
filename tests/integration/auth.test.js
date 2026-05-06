const request = require('supertest');
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const authRoutes = require('../../routes/auth.routes');

// Create test app
const createTestApp = () => {
  const app = express();
  
  app.set('view engine', 'ejs');
  app.set('views', require('path').join(__dirname, '../../views'));
  
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(bodyParser.json());
  
  app.use(session({
    secret: 'test-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
  }));
  
  app.use('/', authRoutes);
  
  return app;
};

describe('Auth Integration Tests', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  describe('GET /login', () => {
    test('should return login page', async () => {
      const response = await request(app)
        .get('/login')
        .expect(200);

      expect(response.text).toContain('login');
    });
  });

  describe('POST /login', () => {
    test('should reject login with missing credentials', async () => {
      const response = await request(app)
        .post('/login')
        .send({ username: '', password: '' })
        .expect(200);

      expect(response.text).toContain('kiritilishi shart');
    });

    test('should reject login with invalid username', async () => {
      const response = await request(app)
        .post('/login')
        .send({ username: 'nonexistent', password: 'password123' })
        .expect(200);

      expect(response.text).toContain('noto\'g\'ri');
    });

    test('should accept valid admin credentials', async () => {
      const response = await request(app)
        .post('/login')
        .send({ username: 'admin', password: 'admin123' })
        .expect(302); // Redirect

      expect(response.headers.location).toBe('/');
    });
  });

  describe('GET /register', () => {
    test('should return register page', async () => {
      const response = await request(app)
        .get('/register')
        .expect(200);

      expect(response.text).toContain('register');
    });
  });

  describe('POST /register', () => {
    test('should reject registration with missing fields', async () => {
      const response = await request(app)
        .post('/register')
        .send({ username: 'test' })
        .expect(200);

      expect(response.text).toContain('to\'ldirilishi shart');
    });

    test('should reject registration with weak password', async () => {
      const response = await request(app)
        .post('/register')
        .send({
          fullname: 'Test User',
          email: 'test@example.com',
          username: 'testuser',
          password: 'weak'
        })
        .expect(200);

      expect(response.text).toContain('8 belgidan');
    });

    test('should reject registration with invalid email', async () => {
      const response = await request(app)
        .post('/register')
        .send({
          fullname: 'Test User',
          email: 'invalid-email',
          username: 'testuser',
          password: 'Test1234'
        })
        .expect(200);

      expect(response.text).toContain('Email formati');
    });
  });

  describe('GET /logout', () => {
    test('should logout and redirect to login', async () => {
      const response = await request(app)
        .get('/logout')
        .expect(302);

      expect(response.headers.location).toBe('/login');
    });
  });
});
