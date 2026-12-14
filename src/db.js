require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'url_shortener',
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT || 5432),
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: true,
    ...(process.env.DB_CA_CERT ? {ca: process.env.DB_CA_CERT.replace(/\\n/g, '\n')} : {})
  } : false,
  connectionTimeoutMillis: 5000
});
module.exports = pool;
