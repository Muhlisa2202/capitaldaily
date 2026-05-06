const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Kapital Dairy API',
      version: '1.0.0',
      description: 'Sut mahsulotlari boshqaruv tizimi API documentation',
      contact: {
        name: 'Kapital Dairy Team',
        email: 'support@kapitaldairy.uz'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server'
      },
      {
        url: 'https://api.kapitaldairy.uz',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        sessionAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'connect.sid',
          description: 'Session cookie authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['fullname', 'email', 'username', 'password'],
          properties: {
            id: {
              type: 'integer',
              description: 'User ID'
            },
            fullname: {
              type: 'string',
              description: 'Full name',
              example: 'John Doe'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address',
              example: 'john@example.com'
            },
            username: {
              type: 'string',
              description: 'Username',
              example: 'johndoe'
            },
            role: {
              type: 'string',
              enum: ['admin', 'manager', 'user'],
              description: 'User role',
              example: 'user'
            }
          }
        },
        XomAshyo: {
          type: 'object',
          required: ['fermer', 'miqdor', 'yoglilik', 'sifat', 'narx'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID'
            },
            sana: {
              type: 'string',
              description: 'Date and time',
              example: '01/05/2026, 10:00:00'
            },
            fermer: {
              type: 'string',
              description: 'Farmer name',
              example: 'Fermer Ismi'
            },
            miqdor: {
              type: 'number',
              description: 'Quantity in liters',
              example: 100
            },
            yoglilik: {
              type: 'number',
              description: 'Fat percentage',
              example: 3.5
            },
            sifat: {
              type: 'string',
              enum: ['A\'lo', 'Yaxshi', 'O\'rtacha'],
              description: 'Quality',
              example: 'A\'lo'
            },
            narx: {
              type: 'number',
              description: 'Price per liter',
              example: 5000
            }
          }
        },
        Sotuv: {
          type: 'object',
          required: ['mijoz', 'mahsulot', 'miqdor', 'narx'],
          properties: {
            id: {
              type: 'integer',
              description: 'Sale ID'
            },
            sana: {
              type: 'string',
              description: 'Date and time'
            },
            mijoz: {
              type: 'string',
              description: 'Customer name'
            },
            mahsulot: {
              type: 'string',
              enum: ['yogurt', 'qatiq', 'pishloq', 'qaymoq'],
              description: 'Product type'
            },
            miqdor: {
              type: 'number',
              description: 'Quantity'
            },
            narx: {
              type: 'number',
              description: 'Price per unit'
            },
            jami: {
              type: 'number',
              description: 'Total amount'
            },
            foyda: {
              type: 'number',
              description: 'Profit'
            }
          }
        },
        Statistics: {
          type: 'object',
          properties: {
            bugungiXomAshyo: {
              type: 'string',
              description: 'Today\'s raw material (liters)'
            },
            bugungiIshlab: {
              type: 'integer',
              description: 'Today\'s production count'
            },
            sutIshlatildi: {
              type: 'string',
              description: 'Milk used today (liters)'
            },
            omborSut: {
              type: 'string',
              description: 'Milk in warehouse (liters)'
            },
            ishlayotganUskunalar: {
              type: 'integer',
              description: 'Working equipment count'
            },
            nosozUskunalar: {
              type: 'integer',
              description: 'Broken equipment count'
            },
            jamiUskunalar: {
              type: 'integer',
              description: 'Total equipment count'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication endpoints'
      },
      {
        name: 'Dashboard',
        description: 'Dashboard and statistics'
      },
      {
        name: 'Xom Ashyo',
        description: 'Raw material management'
      },
      {
        name: 'Ishlab Chiqarish',
        description: 'Production management'
      },
      {
        name: 'Sotuvlar',
        description: 'Sales management'
      },
      {
        name: 'Mijozlar',
        description: 'Customer management'
      }
    ]
  },
  apis: ['./routes/*.js', './controllers/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
