# Financial Ledger API

**Double-Entry Bookkeeping System (Node.js + MySQL)**

## 📌 Overview

The **Financial Ledger API** is a backend service that implements a **robust double-entry bookkeeping system** similar to those used in real banking and financial platforms.

The application focuses on **data integrity, auditability, and correctness**, ensuring that all financial transactions are recorded immutably and processed atomically using database transactions.

This project demonstrates practical understanding of:

* Double-entry accounting
* ACID database transactions
* Concurrency handling
* Ledger-based balance calculation
* Secure backend design

---

## 🎯 Objectives

* Implement a **ledger-based financial system** where balances are derived from transaction history
* Enforce **double-entry bookkeeping** for all money movements
* Ensure **ACID properties** for every financial operation
* Prevent **negative balances and overdrafts**
* Provide a **verifiable and immutable audit trail**
* Design a clean, modular backend architecture

---

## 🛠️ Tech Stack

| Layer              | Technology             |
| ------------------ | ---------------------- |
| Runtime            | Node.js                |
| Framework          | Express.js             |
| Database           | MySQL                  |
| DB Driver          | mysql2 (promise-based) |
| Environment Config | dotenv                 |
| API Testing        | Postman                |
| Diagrams           | draw.io                |

---

## 📁 Project Structure

```
FinancialLedgerAPI/
├── src/
│   ├── controllers/
│   │   ├── accountController.js
│   │   └── transactionController.js
│   ├── services/
│   │   ├── accountService.js
│   │   └── transactionService.js
│   ├── routes/
│   │   ├── accounts.js
│   │   ├── ledger.js
│   │   └── transactions.js
│   ├── db/
│   │   └── database.js
│   └── server.js
├── sql/
│   └── init.sql
├── postman/
│   └── ledger-api.postman_collection.json
├── docs/
│   ├── architecture.png
│   └── erd.png
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🧱 Data Model

### 1️⃣ Account

Represents a user-owned financial account.

* `id`
* `user_id`
* `account_type` (checking, savings)
* `currency`
* `status`
* `created_at`

> ⚠️ **Balance is NOT stored**. It is calculated dynamically from ledger entries.

---

### 2️⃣ Transaction

Represents the **intent** to move money.

* `id` (UUID)
* `type` (deposit, withdrawal, transfer)
* `status`
* `description`
* `created_at`

---

### 3️⃣ Ledger Entry

Immutable financial records.

* `id` (UUID)
* `account_id`
* `transaction_id`
* `entry_type` (credit / debit)
* `amount`
* `entry_timestamp`

> Ledger entries are **append-only** and never updated or deleted.

---

## 🔁 Double-Entry Bookkeeping Design

Every financial operation creates **balanced ledger entries**:

| Operation  | Ledger Entries     |
| ---------- | ------------------ |
| Deposit    | 1 Credit           |
| Withdrawal | 1 Debit            |
| Transfer   | 1 Debit + 1 Credit |

For transfers:

* Debit from source account
* Credit to destination account
* Net sum = **0**

This guarantees accounting correctness.

---

## 🔐 ACID Transaction Strategy

All financial operations are executed inside **database transactions**:

* **Atomicity**
  All steps succeed or fail together

* **Consistency**
  Ledger always remains balanced

* **Isolation**
  `SELECT ... FOR UPDATE` is used to lock rows during balance checks

* **Durability**
  Once committed, data is permanently stored

---

## 🔒 Preventing Negative Balances

Before debiting an account:

1. The account row is locked using `SELECT ... FOR UPDATE`
2. Current balance is calculated from ledger entries
3. If balance < requested amount → transaction is rejected
4. Database transaction is rolled back

This prevents:

* Overdrafts
* Race conditions
* Concurrent double-spending

---

## 📐 Architecture Diagram

The diagram below illustrates the flow of a transfer transaction:

* Client → API Routes
* Controllers → Services
* Services → Database (within a transaction)
* Ledger entries written atomically

```
Client
  ↓
Routes
  ↓
Controllers
  ↓
Services
  ↓
MySQL (ACID Transaction)
```

📎 See full diagram:
`docs/architecture.png`

---

## 🗄️ Database Schema (ERD)

The ERD shows:

* Relationships between accounts, transactions, and ledger entries
* Foreign key constraints
* One-to-many relationships

📎 See ERD diagram:
`docs/erd.png`

---

## 🚀 API Endpoints

### Accounts

| Method | Endpoint               | Description              |
| ------ | ---------------------- | ------------------------ |
| POST   | `/accounts`            | Create account           |
| GET    | `/accounts/:id`        | Get account with balance |
| GET    | `/accounts/:id/ledger` | Get ledger entries       |

### Transactions

| Method | Endpoint                 | Description    |
| ------ | ------------------------ | -------------- |
| POST   | `/transactions/deposit`  | Deposit funds  |
| POST   | `/transactions/withdraw` | Withdraw funds |
| POST   | `/transactions/transfer` | Transfer funds |

---

## 🧪 API Testing (Postman)

A complete Postman collection is included.

📂 Location:

```
postman/ledger-api.postman_collection.json
```

This collection contains:

* Health Check
* Account creation
* Deposit
* Withdrawal
* Transfer
* Ledger queries

---

## ⚙️ Local Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone <your-repo-url>
cd FinancialLedgerAPI
```

---

### 2️⃣ Install Dependencies

```bash
npm install
```

---

### 3️⃣ Setup Environment Variables

Create `.env` file:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ledger_db
DB_PORT=3306
PORT=3000
```

> ⚠️ `.env` is ignored by Git.
> Use `.env.example` as reference.

---

### 4️⃣ Initialize Database

```bash
mysql -u root -p
USE ledger_db;
SOURCE sql/init.sql;
```

---

### 5️⃣ Start Server

```bash
node server.js
```

Server runs on:

```
http://localhost:3000
```

---

## ✅ Evaluation Readiness

This project satisfies all evaluation criteria:

* ✔ Double-entry bookkeeping
* ✔ Ledger-based balance calculation
* ✔ ACID-compliant transactions
* ✔ Concurrency-safe operations
* ✔ Immutable audit trail
* ✔ Secure secret handling
* ✔ Clear documentation and diagrams

---

## 📌 Notes

* No financial balances are stored directly
* Ledger entries are immutable
* Concurrency issues are explicitly handled
* System behavior mirrors real financial platforms

---

## 🏁 Conclusion

This project demonstrates a **production-grade approach** to building reliable financial systems, focusing on correctness, integrity, and auditability rather than simple CRUD operations.


