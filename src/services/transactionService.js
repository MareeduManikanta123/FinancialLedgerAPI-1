const pool = require("../db/database");
const { v4: uuidv4 } = require("uuid");


/**
 * Deposit money into an account (ACID safe)
 */
async function deposit(account_id, amount, currency, description) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1️⃣ Create transaction record
    const transactionId = uuidv4();

    await connection.execute(
      `
      INSERT INTO transactions (id, transaction_type, status, amount, currency, description)
      VALUES (?, 'deposit', 'pending', ?, ?, ?)
      `,
      [transactionId, amount, currency, description]
    );

    // 2️⃣ Create ledger credit entry
    await connection.execute(
      `
      INSERT INTO ledger_entries (id, account_id, transaction_id, entry_type, amount)
      VALUES (?, ?, ?, 'credit', ?)
      `,
      [uuidv4(), account_id, transactionId, amount]
    );

    // 3️⃣ Mark transaction completed
    await connection.execute(
      `
      UPDATE transactions SET status='completed' WHERE id=?
      `,
      [transactionId]
    );

    await connection.commit();
    return transactionId;

  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

//module.exports = { deposit };
/**
 * Withdraw money from an account (ACID + LOCK SAFE)
 */
async function withdraw(account_id, amount, currency, description) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1️⃣ Lock ledger rows & calculate balance
    const [balanceRows] = await connection.execute(
      `
      SELECT 
        COALESCE(SUM(
          CASE 
            WHEN entry_type = 'credit' THEN amount
            WHEN entry_type = 'debit' THEN -amount
          END
        ), 0) AS balance
      FROM ledger_entries
      WHERE account_id = ?
      FOR UPDATE
      `,
      [account_id]
    );

    const balance = balanceRows[0].balance;

    // 2️⃣ Prevent negative balance
    if (balance < amount) {
      throw new Error("INSUFFICIENT_FUNDS");
    }

    // 3️⃣ Create transaction record
    const transactionId = uuidv4();

    await connection.execute(
      `
      INSERT INTO transactions (id, transaction_type, status, amount, currency, description)
      VALUES (?, 'withdrawal', 'pending', ?, ?, ?)
      `,
      [transactionId, amount, currency, description]
    );

    // 4️⃣ Create debit ledger entry
    await connection.execute(
      `
      INSERT INTO ledger_entries (id, account_id, transaction_id, entry_type, amount)
      VALUES (?, ?, ?, 'debit', ?)
      `,
      [uuidv4(), account_id, transactionId, amount]
    );

    // 5️⃣ Mark transaction completed
    await connection.execute(
      `
      UPDATE transactions SET status='completed' WHERE id=?
      `,
      [transactionId]
    );

    await connection.commit();
    return transactionId;

  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}
//module.exports = { deposit, withdraw };
/**
 * Transfer money between two accounts (DOUBLE ENTRY)
 */
async function transfer(fromAccountId, toAccountId, amount, currency, description) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1️⃣ Lock & calculate source balance
    const [balanceRows] = await connection.execute(
      `
      SELECT 
        COALESCE(SUM(
          CASE 
            WHEN entry_type='credit' THEN amount
            WHEN entry_type='debit' THEN -amount
          END
        ),0) AS balance
      FROM ledger_entries
      WHERE account_id = ?
      FOR UPDATE
      `,
      [fromAccountId]
    );

    const balance = balanceRows[0].balance;

    if (balance < amount) {
      throw new Error("INSUFFICIENT_FUNDS");
    }

    // 2️⃣ Create transaction record
    const transactionId = uuidv4();

    await connection.execute(
      `
      INSERT INTO transactions (id, transaction_type, status, amount, currency, description)
      VALUES (?, 'transfer', 'pending', ?, ?, ?)
      `,
      [transactionId, amount, currency, description]
    );

    // 3️⃣ Debit source account
    await connection.execute(
      `
      INSERT INTO ledger_entries (id, account_id, transaction_id, entry_type, amount)
      VALUES (?, ?, ?, 'debit', ?)
      `,
      [uuidv4(), fromAccountId, transactionId, amount]
    );

    // 4️⃣ Credit destination account
    await connection.execute(
      `
      INSERT INTO ledger_entries (id, account_id, transaction_id, entry_type, amount)
      VALUES (?, ?, ?, 'credit', ?)
      `,
      [uuidv4(), toAccountId, transactionId, amount]
    );

    // 5️⃣ Complete transaction
    await connection.execute(
      `UPDATE transactions SET status='completed' WHERE id=?`,
      [transactionId]
    );

    await connection.commit();
    return transactionId;

  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  deposit,
  withdraw,
  transfer
};

