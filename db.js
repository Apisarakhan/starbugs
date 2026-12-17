// เชื่อมต่อฐานข้อมูล PostgreSQL ด้วย Connection Pool
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.PG_USER || 'postgres',
  host: process.env.PG_HOST || 'localhost',
  database: process.env.PG_DATABASE || 'kushop',
  password: process.env.PG_PASSWORD || '1234',
  port: parseInt(process.env.PG_PORT || '5432', 10),
});

pool.on('error', (err) => {
  console.error('Database pool error:', err);
});

module.exports = pool;
