const pool = require('./db/database');

async function test() {
  try {
    const [rows] = await pool.query('SELECT 1+1 AS result');
    console.log("DB Connection Successful! Result =", rows[0].result);
  } catch (err) {
    console.error("DB Connection Failed:", err);
  }
}

test();
