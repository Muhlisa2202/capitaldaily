require('dotenv').config();

module.exports = {
  // JSON database config (current)
  jsonDb: {
    path: './database.json',
    backupPath: process.env.BACKUP_PATH || './backups',
    backupInterval: parseInt(process.env.BACKUP_INTERVAL_HOURS) * 60 * 60 * 1000 || 6 * 60 * 60 * 1000
  },
  
  // PostgreSQL config (for future migration)
  postgres: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'kapital_dairy',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    max: 20, // connection pool size
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000
  }
};
