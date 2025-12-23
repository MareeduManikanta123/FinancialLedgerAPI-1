//const { deposit, withdraw } = require("../services/transactionService");
const { deposit, withdraw, transfer } = require("../services/transactionService");

/**
 * POST /transactions/deposit
 */
async function postDeposit(req, res) {
  try {
    const { account_id, amount, currency, description } = req.body;

    if (!account_id || !amount || amount <= 0) {
      return res.status(400).json({
        error: "account_id and positive amount are required"
      });
    }

    const transactionId = await deposit(
      account_id,
      amount,
      currency || "INR",
      description || "Deposit"
    );

    return res.status(201).json({
      message: "Deposit successful",
      transaction_id: transactionId
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Deposit failed" });
  }
}

/**
 * POST /transactions/withdraw
 */
async function postWithdraw(req, res) {
  try {
    const { account_id, amount, currency, description } = req.body;

    if (!account_id || !amount || amount <= 0) {
      return res.status(400).json({
        error: "account_id and positive amount are required"
      });
    }

    const transactionId = await withdraw(
      account_id,
      amount,
      currency || "INR",
      description || "Withdrawal"
    );

    return res.status(201).json({
      message: "Withdrawal successful",
      transaction_id: transactionId
    });

  } catch (err) {
    if (err.message === "INSUFFICIENT_FUNDS") {
      return res.status(422).json({
        error: "Insufficient balance"
      });
    }

    console.error(err);
    return res.status(500).json({ error: "Withdrawal failed" });
  }
}

module.exports = {
  postDeposit,
  postWithdraw
};

async function postTransfer(req, res) {
  try {
    const { from_account_id, to_account_id, amount, currency, description } = req.body;

    if (!from_account_id || !to_account_id || !amount || amount <= 0) {
      return res.status(400).json({
        error: "from_account_id, to_account_id and positive amount are required"
      });
    }

    const transactionId = await transfer(
      from_account_id,
      to_account_id,
      amount,
      currency || "INR",
      description || "Transfer"
    );

    return res.status(201).json({
      message: "Transfer successful",
      transaction_id: transactionId
    });

  } catch (err) {
    if (err.message === "INSUFFICIENT_FUNDS") {
      return res.status(422).json({ error: "Insufficient balance" });
    }

    console.error(err);
    return res.status(500).json({ error: "Transfer failed" });
  }
}

module.exports = { postDeposit, postWithdraw, postTransfer };

