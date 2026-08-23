/**
 * Double-entry ledger on SQLite.
 * Mirrors src/utils/ledger.ts invariants server-side:
 *  - balances are derived, never stored mutably
 *  - every transfer writes exactly two legs atomically (SQL transaction)
 *  - unique(transaction_id) enforces idempotency at the DB level
 */

const { DatabaseSync } = require('node:sqlite');

class Ledger {
  constructor(db) {
    this.db = db;
    this.createSchema();
  }

  createSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL DEFAULT 'wallet',
        currency TEXT NOT NULL DEFAULT 'DZD',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS ledger_entries (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL REFERENCES accounts(id),
        debit INTEGER NOT NULL CHECK (debit >= 0),
        credit INTEGER NOT NULL CHECK (credit >= 0),
        transaction_id TEXT NOT NULL,
        memo TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- Idempotency enforced by the database itself
      CREATE UNIQUE INDEX IF NOT EXISTS idx_entries_tx_leg
        ON ledger_entries(transaction_id, id);

      -- Fast balance lookups
      CREATE INDEX IF NOT EXISTS idx_entries_account
        ON ledger_entries(account_id);
    `);
  }

  openAccount(id, type = 'wallet') {
    this.db
      .prepare('INSERT OR IGNORE INTO accounts (id, type) VALUES (?, ?)')
      .run(id, type);
  }

  balance(accountId) {
    const row = this.db
      .prepare(
        `SELECT COALESCE(SUM(credit - debit), 0) AS bal
         FROM ledger_entries WHERE account_id = ?`
      )
      .get(accountId);
    return row.bal;
  }

  /**
   * Atomic two-leg transfer. Manual SQL transaction (node:sqlite style):
   * both legs commit together or neither does.
   * Returns { ok, error?, balanceAfter? }
   */
  transfer({ fromId, toId, amount, transactionId, memo = null }) {
    if (!Number.isInteger(amount) || amount <= 0) {
      return { ok: false, status: 400, error: 'Amount must be a positive integer of centimes' };
    }
    if (fromId === toId) {
      return { ok: false, status: 400, error: 'Self-transfer not allowed' };
    }

    const db = this.db;
    db.exec('BEGIN IMMEDIATE'); // take write lock upfront
    try {
      const fromBal = this.balance(fromId);
      if (fromBal < amount) {
        db.exec('ROLLBACK');
        return { ok: false, status: 402, error: 'Insufficient funds' };
      }

      // Idempotency pre-check inside the lock
      const dup = db
        .prepare('SELECT 1 FROM ledger_entries WHERE transaction_id = ? LIMIT 1')
        .get(transactionId);
      if (dup) {
        db.exec('ROLLBACK');
        return { ok: true, idempotentReplay: true };
      }

      const now = new Date().toISOString();
      const insert = db.prepare(
        `INSERT INTO ledger_entries (id, account_id, debit, credit, transaction_id, memo, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      insert.run(`${transactionId}:d`, fromId, amount, 0, transactionId, memo, now);
      insert.run(`${transactionId}:c`, toId, 0, amount, transactionId, memo, now);

      db.exec('COMMIT');
      return { ok: true, balanceAfter: this.balance(fromId) };
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        /* already rolled back */
      }
      return { ok: false, status: 500, error: 'Ledger write failed: ' + err.message };
    }
  }

  /**
   * Deposit from outside the ledger (bank top-up).
   * External source is NOT balance-checked — outside money is unlimited.
   */
  deposit(accountId, amount, transactionId, memo = null) {
    if (!Number.isInteger(amount) || amount <= 0) {
      return { ok: false, status: 400, error: 'Amount must be a positive integer of centimes' };
    }
    const db = this.db;
    db.exec('BEGIN IMMEDIATE');
    try {
      const dup = db
        .prepare('SELECT 1 FROM ledger_entries WHERE transaction_id = ? LIMIT 1')
        .get(transactionId);
      if (dup) {
        db.exec('ROLLBACK');
        return { ok: true, idempotentReplay: true };
      }

      const now = new Date().toISOString();
      const insert = db.prepare(
        `INSERT INTO ledger_entries (id, account_id, debit, credit, transaction_id, memo, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      insert.run(`${transactionId}:d`, 'system:external', amount, 0, transactionId, memo, now);
      insert.run(`${transactionId}:c`, accountId, 0, amount, transactionId, memo, now);

      db.exec('COMMIT');
      return { ok: true, balanceAfter: this.balance(accountId) };
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        /* already rolled back */
      }
      return { ok: false, status: 500, error: 'Ledger write failed: ' + err.message };
    }
  }

  history(accountId, limit = 50) {
    return this.db
      .prepare(
        `SELECT debit, credit, transaction_id AS transactionId, memo, created_at AS createdAt
         FROM ledger_entries WHERE account_id = ?
         ORDER BY created_at DESC, rowid DESC LIMIT ?`
      )
      .all(accountId, limit);
  }
}

module.exports = { Ledger };
