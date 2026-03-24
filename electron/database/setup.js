import sqlite3 from 'sqlite3';
import path from 'path';
import { app } from 'electron';

let db;

export function initDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'financemanager.sqlite');
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('[DB] Error opening database', err);
    } else {
      console.log('[DB] Connected at', dbPath);
      db.run('PRAGMA journal_mode = WAL;');
      db.run('PRAGMA foreign_keys = ON;');
      createTables();
    }
  });
  return db;
}

export function getDb() {
  return db;
}

function createTables() {
  db.serialize(() => {
    // ── Categories ──────────────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS categories (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT    NOT NULL UNIQUE,
      type TEXT    NOT NULL DEFAULT 'both',
      icon TEXT    DEFAULT 'Tag',
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`);

    // ── Payment Methods ──────────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS payment_methods (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT    NOT NULL UNIQUE,
      is_default INTEGER NOT NULL DEFAULT 0
    )`);

    // ── Transactions ─────────────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      date        TEXT    NOT NULL,
      amount      REAL    NOT NULL,
      type        TEXT    NOT NULL CHECK(type IN ('income','expense')),
      category    TEXT    NOT NULL DEFAULT 'General',
      description TEXT    NOT NULL DEFAULT '',
      payment_method TEXT DEFAULT 'Cash',
      notes       TEXT    DEFAULT '',
      status      TEXT    NOT NULL DEFAULT 'Completed',
      created_at  TEXT    DEFAULT (datetime('now'))
    )`);

    // ── Budgets ──────────────────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS budgets (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      amount   REAL NOT NULL,
      month    TEXT NOT NULL,
      UNIQUE(category, month)
    )`);

    // ── Savings Goals ────────────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS savings_goals (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      target      REAL NOT NULL,
      current     REAL NOT NULL DEFAULT 0,
      deadline    TEXT,
      icon        TEXT DEFAULT 'Target',
      color       TEXT DEFAULT 'var(--primary)',
      created_at  TEXT DEFAULT (datetime('now'))
    )`);

    // ── Settings ─────────────────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT
    )`);

    // ── Seed default data ─────────────────────────────────────────────────────
    seedDefaults();
  });
}

function seedDefaults() {
  // Default categories
  const defaultCategories = [
    { name: 'Salary',        type: 'income',  icon: 'Briefcase',   is_default: 1 },
    { name: 'Freelance',     type: 'income',  icon: 'Laptop',      is_default: 1 },
    { name: 'Investment',    type: 'income',  icon: 'TrendingUp',  is_default: 1 },
    { name: 'Other Income',  type: 'income',  icon: 'PlusCircle',  is_default: 1 },
    { name: 'Food',          type: 'expense', icon: 'UtensilsCrossed', is_default: 1 },
    { name: 'Transport',     type: 'expense', icon: 'Car',         is_default: 1 },
    { name: 'Shopping',      type: 'expense', icon: 'ShoppingBag', is_default: 1 },
    { name: 'Housing',       type: 'expense', icon: 'Home',        is_default: 1 },
    { name: 'Entertainment', type: 'expense', icon: 'Tv',          is_default: 1 },
    { name: 'Health',        type: 'expense', icon: 'Heart',       is_default: 1 },
    { name: 'Education',     type: 'expense', icon: 'BookOpen',    is_default: 1 },
    { name: 'Travel',        type: 'expense', icon: 'Plane',       is_default: 1 },
    { name: 'Utilities',     type: 'expense', icon: 'Zap',         is_default: 1 },
    { name: 'UPI',           type: 'both',    icon: 'Smartphone',  is_default: 1 },
    { name: 'General',       type: 'both',    icon: 'Tag',         is_default: 1 },
  ];
  const catStmt = db.prepare(
    `INSERT OR IGNORE INTO categories (name, type, icon, is_default) VALUES (?, ?, ?, ?)`
  );
  defaultCategories.forEach(c => catStmt.run(c.name, c.type, c.icon, c.is_default));
  catStmt.finalize();

  // Default payment methods
  const defaultMethods = ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Other'];
  const pmStmt = db.prepare(`INSERT OR IGNORE INTO payment_methods (name, is_default) VALUES (?, ?)`);
  defaultMethods.forEach((m, i) => pmStmt.run(m, i === 0 ? 1 : 0));
  pmStmt.finalize();

  // Default settings
  db.get('SELECT count(*) as count FROM settings', (err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?)`);
      stmt.run('userName', 'User');
      stmt.run('userRole', 'Personal');
      stmt.run('currency', 'INR');
      stmt.run('currencySymbol', '₹');
      stmt.run('avatar', '');
      stmt.run('setupComplete', '0');
      stmt.run('theme', 'default');
      stmt.finalize();
    }
  });
}
