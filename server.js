require("dotenv").config();
const express = require("express");
const app = express();

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Financial Ledger API Running..." });
});

// ROUTES
const accountsRoute = require("./src/routes/accounts");
const transactionsRoute = require("./src/routes/transactions");

app.use("/accounts", accountsRoute);
app.use("/transactions", transactionsRoute);

// Server start
const PORT = process.env.APP_PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
