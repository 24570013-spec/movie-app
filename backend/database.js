require('dotenv').config();
const mysql = require('mysql2');

if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) {
  console.warn('DB env vars are incomplete. Using fallback defaults from database.js.');
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sinema_jayakarta',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  connectionLimit: process.env.DB_CONNECTION_LIMIT ? Number(process.env.DB_CONNECTION_LIMIT) : 10
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to database:', {
      code: err.code || null,
      errno: err.errno || null,
      sqlState: err.sqlState || null,
      message: err.message || String(err)
    });
    return;
  }
  console.log('Connected to MySQL database');
  connection.release();
});

module.exports = pool;
