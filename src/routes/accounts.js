const express = require("express");
const router = express.Router();

const {
  postCreateAccount,
  getAccountDetails,
  getAccountLedgerHistory
} = require("../controllers/accountController");

/**
 * POST /accounts
 * Create a new account
 */
router.post("/", postCreateAccount);

/**
 * GET /accounts/:id
 * Get account details with balance
 */
router.get("/:id", getAccountDetails);

/**
 * GET /accounts/:id/ledger
 * Get ledger history for an account
 */
router.get("/:id/ledger", getAccountLedgerHistory);

module.exports = router;
