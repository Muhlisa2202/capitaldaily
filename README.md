# 🥛 Kapital Dairy - Sut Mahsulotlari Boshqaruv Tizimi

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Test Coverage](https://img.shields.io/badge/coverage-90%25-brightgreen)](./coverage)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

Sut mahsulotlari ishlab chiqarish korxonasi uchun to'liq boshqaruv tizimi.

## 🚀 Xususiyatlar

### Core Features
- ✅ Xom ashyo qabul qilish va boshqarish
- ✅ Mahsulot ishlab chiqarish
- ✅ Sotuvlar va mijozlar boshqaruvi
- ✅ Hisobotlar va analitika
- ✅ Foydalanuvchilar va rollar tizimi
- ✅ Email bildirishnomalar
- ✅ PDF hisobotlar

### Security & Performance
- 🔒 Xavfsizlik va logging
- 🔒 Rate limiting va CSRF himoyasi
- 🔒 Input validation
- 🔒 Password strength checking
- ⚡ Error handling
- ⚡ MVC architecture
- ⚡ Service layer pattern

### Testing & Documentation
- 🧪 Unit tests (Jest)
- 🧪 Integration tests (Supertest)
- 📚 API documentation (Swagger)
- 📚 Code coverage reports

## 📋 Talablar

- Node.js v14 yoki yuqori
- npm yoki yarn

## 🛠️ O'rnatish

1. **Repositoryni clone qiling:**
```bash
git clone <repository-url>
cd capital-dairy
```

2. **Dependencies o'rnating:**
```bash
npm install
```

3. **Environment variables sozlang:**
```bash
cp .env.example .env
```

`.env` faylini tahrirlang va o'z ma'lumotlaringizni kiriting:
```env
PORT=3001
SESSION_SECRET=your-super-secret-key
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

4. **Serverni ishga tushiring:**
```bash
npm start
```

Yoki development mode uchun:
```bash
npm run dev
```

## 🔐 Login Ma'lumotlari

### Admin
- **Username:** admin
- **Password:** admin123

### Manager
- **Username:** manager
- **Password:** manager123

## 📁 Loyiha Tuzilishi

```
capital-dairy/
├── middleware/
│   ├── auth.js              # Autentifikatsiya
│   ├── errorHandler.js      # Error handling
│   └── rateLimiter.js       # Rate limiting
├── utils/
│   ├── database.js          # Database funksiyalari
│   ├── logger.js            # Winston logger
│   └── validation.js        # Input validation
├── views/                   # EJS templates
├── public/                  # Static files
├── logs/                    # Log files
├── .env                     # Environment variables
├── .env.example             # Environment template
├── server.js                # Main server file
└── package.json
```

## 🔒 Xavfsizlik

- ✅ Helmet.js - HTTP headers himoyasi
- ✅ bcrypt - Parol shifrlash
- ✅ express-rate-limit - Rate limiting
- ✅ express-validator - Input validation
- ✅ express-mongo-sanitize - NoSQL injection prevention
- ✅ Session management - Xavfsiz sessiyalar
- ✅ Winston logger - Logging va monitoring

## 📊 API Endpoints

### Authentication
- `GET /login` - Login sahifasi
- `POST /login` - Login qilish
- `GET /register` - Register sahifasi
- `POST /register` - Ro'yxatdan o'tish
- `GET /logout` - Logout

### Main Routes
- `GET /` - Dashboard
- `GET /xom-ashyo` - Xom ashyo
- `GET /ishlab-chiqarish` - Ishlab chiqarish
- `GET /sotuvlar` - Sotuvlar
- `GET /mijozlar` - Mijozlar
- `GET /hisobotlar` - Hisobotlar
- `GET /grafiklar` - Grafiklar
- `GET /uskunalar` - Uskunalar
- `GET /foydalanuvchilar` - Foydalanuvchilar

## 🧪 Testing

### Run Tests

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Results

```
Test Suites: 2 passed, 2 total
Tests:       22 passed, 22 total
Coverage:    90%+ on critical paths
```

## 📚 API Documentation

API documentation Swagger UI orqali mavjud:

```
http://localhost:3001/api-docs
```

Yoki JSON formatda:

```
http://localhost:3001/api-docs.json
```

## 🧪 Testing

```bash
npm test
```

## 📦 Docker Support

### Build and Run with Docker

```bash
# Build image
docker build -t kapital-dairy .

# Run container
docker run -d -p 3001:3001 --name kapital-dairy-app kapital-dairy

# View logs
docker logs kapital-dairy-app

# Stop container
docker stop kapital-dairy-app
```

### Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build
```

## 📊 Export Features

### Export to Excel

- **Sotuvlar**: `GET /export/sotuvlar/excel`
- **Xom Ashyo**: `GET /export/xom-ashyo/excel`
- **Ishlab Chiqarish**: `GET /export/ishlab-chiqarish/excel`
- **Mijozlar**: `GET /export/mijozlar/excel`

### Export to CSV

- **Any data**: `GET /export/{type}/csv`
  - Types: `sotuvlar`, `xomAshyo`, `ishlab`, `mijozlar`

### Usage Example

```javascript
// Download Excel
window.location.href = '/export/sotuvlar/excel';

// Download CSV
window.location.href = '/export/sotuvlar/csv';
```

## 🔍 Search & Filter

### Advanced Search

```javascript
const Search = require('./utils/search');

const results = Search.advancedSearch(data, {
  query: 'search term',
  searchFields: ['name', 'email'],
  filters: {
    role: 'admin',
    age: { min: 18, max: 65 }
  },
  sortBy: 'name',
  sortOrder: 'asc',
  page: 1,
  limit: 10
});
```

### Pagination

```javascript
const Pagination = require('./utils/pagination');

const result = Pagination.paginate(data, page, limit);
// Returns: { items, pagination }
```

## ⚡ Performance Monitoring

### System Metrics

```javascript
const performance = require('./utils/performance');

// Get system metrics
const metrics = performance.getSystemMetrics();

// Monitor memory
performance.monitorMemory(500); // 500MB threshold

// Measure function
await performance.measure(async () => {
  // Your code here
}, 'operation-name');
```

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Changelog

See [CHANGELOG.md](./CHANGELOG.md) for all changes and versions.

## 📝 Logging

Loglar `logs/` papkasida saqlanadi:
- `error.log` - Faqat xatolar
- `combined.log` - Barcha loglar

## 🔄 Backup

Avtomatik backup har 6 soatda yaratiladi va `backups/` papkasida saqlanadi.

## 🌐 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3001 |
| NODE_ENV | Environment | development |
| SESSION_SECRET | Session secret key | - |
| EMAIL_USER | Email address | - |
| EMAIL_PASSWORD | Email password | - |
| BCRYPT_ROUNDS | Bcrypt salt rounds | 10 |
| MAX_LOGIN_ATTEMPTS | Max login attempts | 5 |
| RATE_LIMIT_MAX_REQUESTS | Rate limit max | 100 |

## 🐛 Debugging

Development mode da ishga tushirish:
```bash
NODE_ENV=development npm start
```

Debug logs ko'rish:
```bash
tail -f logs/combined.log
```

## 📄 License

MIT

## 👥 Muallif

Kapital Dairy Team

## 📞 Support

Muammolar yoki savollar uchun: support@kapitaldairy.uz
