# Contributing to Kapital Dairy

Kapital Dairy loyihasiga hissa qo'shganingiz uchun rahmat! 🎉

## 📋 Qoidalar

### Code Style

- **JavaScript**: ES6+ sintaksisidan foydalaning
- **Indentation**: 2 space
- **Quotes**: Single quotes (`'`) ishlatiladi
- **Semicolons**: Har bir statement oxirida `;` qo'ying
- **Naming**:
  - Variables: `camelCase`
  - Constants: `UPPER_SNAKE_CASE`
  - Classes: `PascalCase`
  - Files: `kebab-case.js`

### Git Workflow

1. **Fork** qiling repository ni
2. **Branch** yarating: `git checkout -b feature/yangi-funksiya`
3. **Commit** qiling: `git commit -m 'feat: yangi funksiya qo'shildi'`
4. **Push** qiling: `git push origin feature/yangi-funksiya`
5. **Pull Request** oching

### Commit Messages

Commit messages [Conventional Commits](https://www.conventionalcommits.org/) formatida bo'lishi kerak:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: Yangi funksiya
- `fix`: Bug fix
- `docs`: Documentation o'zgarishi
- `style`: Code style (formatting, semicolons, etc)
- `refactor`: Code refactoring
- `test`: Test qo'shish yoki o'zgartirish
- `chore`: Build yoki auxiliary tools

**Examples:**
```
feat(auth): add password reset functionality
fix(sales): correct profit calculation
docs(readme): update installation instructions
test(auth): add unit tests for login
```

## 🧪 Testing

Har bir yangi funksiya uchun test yozing:

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Test Coverage

Minimum test coverage:
- **Branches**: 50%
- **Functions**: 50%
- **Lines**: 50%
- **Statements**: 50%

## 📁 Project Structure

```
Capital dairy/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Express middleware
├── routes/          # Route definitions
├── services/        # Business logic
├── utils/           # Utility functions
├── views/           # EJS templates
├── tests/           # Test files
│   ├── unit/       # Unit tests
│   └── integration/ # Integration tests
└── public/          # Static files
```

## 🔍 Code Review

Pull Request ochishdan oldin:

1. ✅ Barcha testlar o'tishi kerak
2. ✅ Linter xatosi bo'lmasligi kerak
3. ✅ Code coverage kamaymasligi kerak
4. ✅ Documentation yangilangan bo'lishi kerak
5. ✅ Commit messages to'g'ri formatda bo'lishi kerak

## 🐛 Bug Report

Bug topilsa, issue oching va quyidagilarni kiriting:

- **Title**: Qisqa va aniq
- **Description**: Bug haqida batafsil
- **Steps to reproduce**: Qanday takrorlash mumkin
- **Expected behavior**: Qanday ishlashi kerak
- **Actual behavior**: Qanday ishlayapti
- **Screenshots**: Agar kerak bo'lsa
- **Environment**: OS, Node version, Browser

## 💡 Feature Request

Yangi funksiya taklif qilish uchun:

- **Title**: Funksiya nomi
- **Description**: Nima qilishi kerak
- **Use case**: Qayerda ishlatiladi
- **Alternatives**: Boshqa yechimlar

## 📝 Documentation

Documentation yozishda:

- Aniq va qisqa bo'lsin
- Code examples qo'shing
- Screenshots qo'shing (agar kerak bo'lsa)
- Uzbek tilida yozing

## ⚡ Performance

- Optimizatsiya qiling
- N+1 query muammosidan qoching
- Caching ishlatilsin
- Lazy loading qo'shing

## 🔒 Security

- Input validation qo'shing
- SQL injection oldini oling
- XSS himoyasini qo'shing
- Sensitive data log qilmang
- Environment variables ishlatilsin

## 🤝 Code of Conduct

- Hurmatli bo'ling
- Konstruktiv fikr bildiring
- Boshqalarga yordam bering
- Diskriminatsiya qilmang

## 📞 Contact

Savollar bo'lsa:
- Email: support@kapitaldairy.uz
- GitHub Issues: [Issues](https://github.com/kapitaldairy/issues)

Rahmat! 🙏
