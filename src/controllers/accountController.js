const {
  createAccount,
  getAccountById,
  getAccountBalance,
  getAccountLedger
} = require("../services/accountService");

/**
 * POST /accounts
 * Create a new account
 */
async function postCreateAccount(req, res) {
  try {
    const { user_id, account_type, currency, status } = req.body;

    if (!user_id || !account_type) {
      return res
        .status(400)
        .json({ error: "user_id and account_type required" });
    }

    const accountId = await createAccount(
      user_id,
      account_type,
      currency || "INR",
      status || "active"
    );

    return res.status(201).json({
      message: "Account created",
      account_id: accountId
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}

/**
 * GET /accounts/:id
 * Get account details with dynamic balance
 */
async function getAccountDetails(req, res) {
  try {
    const accountId = req.params.id;

    const account = await getAccountById(accountId);

    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }

    const balance = await getAccountBalance(accountId);

    return res.json({
      ...account,
      balance
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}

/**
 * GET /accounts/:id/ledger
 * Get full ledger history of an account
 */
async function getAccountLedgerHistory(req, res) {
  try {
    const accountId = req.params.id;

    const account = await getAccountById(accountId);
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }

    const ledger = await getAccountLedger(accountId);

    return res.json(ledger);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}

/**
 * Export controller functions
 */
module.exports = {
  postCreateAccount,
  getAccountDetails,
  getAccountLedgerHistory
};
