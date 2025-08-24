const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'movies'
});

async function init() {
  const conn = await pool.getConnection();
  await conn.query(`CREATE TABLE IF NOT EXISTS watched (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tmdb_id INT UNIQUE,
    title VARCHAR(255),
    poster_path VARCHAR(255)
  )`);
  await conn.query(`CREATE TABLE IF NOT EXISTS recommendations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tmdb_id INT UNIQUE,
    title VARCHAR(255),
    poster_path VARCHAR(255)
  )`);
  conn.release();
}

module.exports = {
  query: (...args) => pool.query(...args),
  init
};
