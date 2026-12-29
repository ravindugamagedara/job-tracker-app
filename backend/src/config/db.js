const { Pool } = require('pg');
require('dotenv').config();

// connection pool for PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Database connect successfully message
pool.on('connect', () => {
  console.log('PostgreSQLDB connected successfully');
});

// Unexpected error handle
pool.on('error', (err) => {
  console.error('Database connection error:', err);
  process.exit(-1);
});

module.exports = pool;