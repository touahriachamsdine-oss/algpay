export type AccountType = 'wallet' | 'merchant' | 'bank' | 'system';

export interface Account {
  id: string;
  type: AccountType;
  currency: 'DZD';
}

export interface LedgerEntry {
  id: string;
  accountId: string;
  /** Money leaving the account */
  debit: number;
  /** Money entering the account */
  credit: number;
  transactionId: string;
  createdAt: string;
}

export interface PostResult {
  ok: boolean;
  error?: string;
  balanceAfter?: number;
}

/**
 * Double-entry ledger.
 * Invariant: total debits === total credits at ALL times.
 * Balances are always DERIVED from entries — never stored mutably.
 * All amounts are integer centimes to avoid floating-point drift.
 */
export class Ledger {
  private entries: LedgerEntry[] = [];
  private accounts = new Map<string, Account>();
  private seq = 0;

  constructor(initialEntries: LedgerEntry[] = []) {
    this.entries = [...initialEntries];
    this.reindex();
  }

  private reindex(): void {
    this.accounts.clear();
    for (const e of this.entries) {
      if (!this.accounts.has(e.accountId)) {
        this.accounts.set(e.accountId, { id: e.accountId, type: 'wallet', currency: 'DZD' });
      }
    }
  }

  openAccount(id: string, type: AccountType = 'wallet'): void {
    if (!this.accounts.has(id)) {
      this.accounts.set(id, { id, type, currency: 'DZD' });
    }
  }

  hasAccount(id: string): boolean {
    return this.accounts.has(id);
  }

  balance(accountId: string): number {
    return this.entries.reduce(
      (sum, e) => (e.accountId === accountId ? sum + e.credit - e.debit : sum),
      0
    );
  }

  /** Global invariant check — must hold after every post. */
  balanced(): boolean {
    const debits = this.entries.reduce((s, e) => s + e.debit, 0);
    const credits = this.entries.reduce((s, e) => s + e.credit, 0);
    return debits === credits;
  }

  /**
   * Atomic two-leg transfer: debit sender, credit receiver.
   * Both legs are written or NEITHER is.
   */
  transfer(
    fromAccountId: string,
    toAccountId: string,
    amountCentimes: number,
    transactionId: string,
    now: Date = new Date()
  ): PostResult {
    // --- Validation gate (nothing mutated yet) ---
    if (!Number.isInteger(amountCentimes) || amountCentimes <= 0) {
      return { ok: false, error: 'Amount must be a positive integer (centimes)' };
    }
    if (!this.hasAccount(fromAccountId)) return { ok: false, error: 'Unknown source account' };
    if (!this.hasAccount(toAccountId)) return { ok: false, error: 'Unknown destination account' };
    if (fromAccountId === toAccountId) return { ok: false, error: 'Self-transfer not allowed' };
    if (this.entries.some(e => e.transactionId === transactionId)) {
      return { ok: false, error: 'Duplicate transactionId (idempotency guard)' };
    }

    const fromBalance = this.balance(fromAccountId);
    if (fromBalance < amountCentimes) {
      return { ok: false, error: 'Insufficient funds' };
    }

    // --- Commit phase ---
    const ts = now.toISOString();
    this.seq += 1;

    this.entries.push({
      id: `${transactionId}-d`,
      accountId: fromAccountId,
      debit: amountCentimes,
      credit: 0,
      transactionId,
      createdAt: ts,
    });
    this.entries.push({
      id: `${transactionId}-c`,
      accountId: toAccountId,
      debit: 0,
      credit: amountCentimes,
      transactionId,
      createdAt: ts,
    });

    if (!this.balanced()) {
      // Rollback should be impossible by construction; belt-and-braces.
      this.entries = this.entries.filter(e => e.transactionId !== transactionId);
      return { ok: false, error: 'Ledger invariant violated — transaction rolled back' };
    }

    return { ok: true, balanceAfter: this.balance(fromAccountId) };
  }

  /**
   * Deposit: funds enter wallet from outside the ledger (e.g. bank top-up).
   * Unlike transfer(), the EXTERNAL side is not balance-checked —
   * outside-the-ledger money is unlimited by definition.
   */
  deposit(accountId: string, amountCentimes: number, transactionId: string, now: Date = new Date()): PostResult {
    if (!Number.isInteger(amountCentimes) || amountCentimes <= 0) {
      return { ok: false, error: 'Amount must be a positive integer (centimes)' };
    }
    if (!this.hasAccount(accountId)) return { ok: false, error: 'Unknown destination account' };
    if (this.entries.some(e => e.transactionId === transactionId)) {
      return { ok: false, error: 'Duplicate transactionId (idempotency guard)' };
    }

    this.openAccount('system:external', 'system');
    const ts = now.toISOString();

    this.entries.push({
      id: `${transactionId}-d`,
      accountId: 'system:external',
      debit: amountCentimes,
      credit: 0,
      transactionId,
      createdAt: ts,
    });
    this.entries.push({
      id: `${transactionId}-c`,
      accountId,
      debit: 0,
      credit: amountCentimes,
      transactionId,
      createdAt: ts,
    });

    if (!this.balanced()) {
      this.entries = this.entries.filter(e => e.transactionId !== transactionId);
      return { ok: false, error: 'Ledger invariant violated — transaction rolled back' };
    }

    return { ok: true, balanceAfter: this.balance(accountId) };
  }

  history(accountId: string): LedgerEntry[] {
    // Newest first; ties broken by insertion order (later wins) so
    // same-millisecond entries still sort deterministically.
    return this.entries
      .map((entry, idx) => ({ entry, idx }))
      .filter(({ entry }) => entry.accountId === accountId)
      .sort((a, b) => {
        const byTime = b.entry.createdAt.localeCompare(a.entry.createdAt);
        return byTime !== 0 ? byTime : b.idx - a.idx;
      })
      .map(({ entry }) => entry);
  }

  export(): LedgerEntry[] {
    return [...this.entries];
  }
}
