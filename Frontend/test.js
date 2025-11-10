import db from './lib/db.js';

async function testConnection() {
  try {
    const [rows] = await db.query('SELECT NOW() AS now');
    console.log('Connected! Time:', rows[0].now);
  } catch (err) {
    console.error('Connection failed:', err);
  }
}

testConnection();
