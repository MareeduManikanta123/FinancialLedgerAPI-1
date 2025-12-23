

CREATE DATABASE IF NOT EXISTS ledger_db;
USE ledger_db;

CREATE TABLE accounts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_type ENUM('checking', 'savings') NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status ENUM('active','frozen','closed') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



CREATE TABLE transactions (
    id CHAR(36) PRIMARY KEY,
    transaction_type ENUM('transfer','deposit','withdrawal') NOT NULL,
    status ENUM('pending','completed','failed') NOT NULL DEFAULT 'pending',
    amount DECIMAL(18,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE ledger_entries (
    id CHAR(36) PRIMARY KEY,
    account_id BIGINT UNSIGNED NOT NULL,
    transaction_id CHAR(36) NOT NULL,
    entry_type ENUM('debit','credit') NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    entry_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (account_id) REFERENCES accounts(id),
    FOREIGN KEY (transaction_id) REFERENCES transactions(id)
);



ALTER TABLE ledger_entries
    MODIFY id CHAR(36) PRIMARY KEY,
    LOCK = NONE;
