const express = require("express");
const router = express.Router();

//const { postDeposit } = require("../controllers/transactionController");
//const { postDeposit, postWithdraw } = require("../controllers/transactionController");
const {
  postDeposit,
  postWithdraw,
  postTransfer
} = require("../controllers/transactionController");
/**
 * POST /transactions/deposit
 */
router.post("/deposit", postDeposit);
router.post("/withdraw", postWithdraw);
router.post("/transfer", postTransfer);

module.exports = router;


