const pool = require("../db/database");

/**
 * Create a new account
 */
async function createAccount(user_id, account_type, currency, status) {
  const sql = `
    INSERT INTO accounts (user_id, account_type, currency, status)
    VALUES (?, ?, ?, ?)
  `;

  const [result] = await pool.execute(sql, [
    user_id,
    account_type,
    currency,
    status
  ]);

  return result.insertId;
}

/**
 * Get account by ID
 */
async function getAccountById(account_id) {
  const sql = `SELECT * FROM accounts WHERE id = ?`;

  const [rows] = await pool.execute(sql, [account_id]);

  if (rows.length === 0) return null;

  return rows[0];
}

/**
 * Calculate account balance from ledger entries
 */
async function getAccountBalance(account_id) {
  const sql = `
    SELECT 
      COALESCE(
        SUM(
          CASE 
            WHEN entry_type = 'credit' THEN amount
            WHEN entry_type = 'debit' THEN -amount
          END
        ), 
      0) AS balance
    FROM ledger_entries
    WHERE account_id = ?
  `;

  const [rows] = await pool.execute(sql, [account_id]);

  return rows[0].balance;
}

/**
 * Get full ledger history for an account
 */
async function getAccountLedger(account_id) {
  const sql = `
    SELECT 
      id,
      transaction_id,
      entry_type,
      amount,
      entry_timestamp
    FROM ledger_entries
    WHERE account_id = ?
    ORDER BY entry_timestamp ASC
  `;

  const [rows] = await pool.execute(sql, [account_id]);
  return rows;
}

/**
 * Export all service functions
 */
module.exports = {
  createAccount,
  getAccountById,
  getAccountBalance,
  getAccountLedger
};
