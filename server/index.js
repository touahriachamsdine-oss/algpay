const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { DatabaseSync } = require('node:sqlite');
const { Ledger } = require('./ledger');

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const DA = 100; // centimes per dinar

const db = new DatabaseSync(process.env.DB_PATH || 'algpay.db');
db.exec('PRAGMA journal_mode = WAL'); // durability under concurrency
db.exec('PRAGMA foreign_keys = ON');

const ledger = new Ledger(db);
const app = express();
app.use(cors());
app.use(express.json());

// ---------- auth helpers ----------

function sign(user) {
  return jwt.sign({ sub: user.id, handle: user.handle }, JWT_SECRET, { expiresIn: '7d' });
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Seed demo accounts (centimes)
function seed() {
  const users = [
    { id: 'u_karim', name: 'Karim Bensalem', handle: '@karim.t', phone: '+213555000001' },
    { id: 'u_sara', name: 'Sara Khelifi', handle: '@sara.k', phone: '+213555000002' },
    { id: 'u_ahmed', name: 'Ahmed Benali', handle: '@ahmed.b', phone: '+213555000003' },
  ];
  for (const u of users) {
    db.prepare(
      `INSERT OR IGNORE INTO users (id, name, handle, phone) VALUES (?, ?, ?, ?)`
    ).run(u.id, u.name, u.handle, u.phone);
    ledger.openAccount(u.id);
    ledger.deposit(u.id, 15_500 * DA, `seed-${u.id}`, 'Seed balance');
  }
}
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    handle TEXT UNIQUE NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
seed();

// ---------- routes ----------

app.get('/health', (_req, res) => res.json({ ok: true, service: 'algpay-api' }));

// Demo login by phone (real OTP flow would send SMS and verify here)
app.post('/auth/login', (req, res) => {
  const { phone } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
  if (!user) return res.status(404).json({ error: 'No account for this number' });
  res.json({ token: sign(user), user: { id: user.id, name: user.name, handle: user.handle } });
});

app.get('/me', auth, (req, res) => {
  const user = db.prepare('SELECT id, name, handle FROM users WHERE id = ?').get(req.user.sub);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const balanceCentimes = ledger.balance(user.id);
  res.json({ ...user, balance: Math.floor(balanceCentimes / DA) });
});

// Idempotent P2P transfer. Client sends the SAME idempotencyKey on retries.
app.post('/transfers', auth, (req, res) => {
  const { toHandle, amount, note, idempotencyKey } = req.body || {};

  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    return res.status(400).json({ error: 'idempotencyKey is required' });
  }
  if (!Number.isInteger(amount) || amount <= 0 || amount > 20_000 * DA) {
    return res.status(400).json({ error: 'Invalid amount (max 20.000 DA)' });
  }

  const recipient = db
    .prepare('SELECT id FROM users WHERE handle = ?')
    .get(toHandle);
  if (!recipient) return res.status(404).json({ error: 'Recipient not found' });

  const result = ledger.transfer({
    fromId: req.user.sub,
    toId: recipient.id,
    amount: amount * DA,
    transactionId: idempotencyKey,
    memo: note || null,
  });

  if (!result.ok) {
    return res.status(result.status || 500).json({ error: result.error });
  }
  res.status(201).json({
    ok: true,
    transactionId: idempotencyKey,
    balanceAfter: result.balanceAfter != null ? Math.floor(result.balanceAfter / DA) : undefined,
  });
});

app.post('/topups', auth, (req, res) => {
  const { amount, source, idempotencyKey } = req.body || {};
  if (!idempotencyKey) return res.status(400).json({ error: 'idempotencyKey is required' });
  if (!Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }
  const result = ledger.deposit(req.user.sub, amount * DA, idempotencyKey, source || 'topup');
  if (!result.ok) return res.status(result.status || 500).json({ error: result.error });
  res.status(201).json({ ok: true, transactionId: idempotencyKey });
});

app.get('/transactions', auth, (req, res) => {
  const rows = ledger.history(req.user.sub, 100);
  res.json(
    rows.map(r => ({
      type: r.credit > 0 ? 'received' : 'sent',
      amount: Math.floor((r.credit || r.debit) / DA),
      note: r.memo,
      transactionId: r.transactionId,
      date: r.createdAt,
    }))
  );
});

// Global ledger invariant endpoint — ops can verify integrity any time
app.get('/admin/invariant', (_req, res) => {
  const row = db
    .prepare(`SELECT COALESCE(SUM(credit - debit), 0) AS drift FROM ledger_entries`)
    .get();
  // system:external intentionally carries the negative offset; true drift must be 0
  const debits = db.prepare(`SELECT COALESCE(SUM(debit),0) d FROM ledger_entries`).get().d;
  const credits = db.prepare(`SELECT COALESCE(SUM(credit),0) c FROM ledger_entries`).get().c;
  res.json({ balanced: debits === credits, debits, credits });
});

app.listen(PORT, () => {
  console.log(`AlgPay API listening on :${PORT}`);
});
