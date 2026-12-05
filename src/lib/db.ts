import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

function init() {
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const db = new Database(path.join(dir, "billing.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
  CREATE TABLE IF NOT EXISTS customers(
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT, phone TEXT,
    billing_address TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS items(
    id INTEGER PRIMARY KEY AUTOINCREMENT, sku TEXT UNIQUE, name TEXT NOT NULL, description TEXT,
    unit_price REAL NOT NULL CHECK(unit_price>=0), tax_rate REAL NOT NULL DEFAULT 0 CHECK(tax_rate>=0),
    stock_qty INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS invoices(
    id INTEGER PRIMARY KEY AUTOINCREMENT, invoice_number TEXT NOT NULL UNIQUE,
    customer_id INTEGER NOT NULL REFERENCES customers(id), issue_date TEXT NOT NULL, due_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT','SENT','PAID','OVERDUE')),
    discount_amount REAL NOT NULL DEFAULT 0, subtotal REAL NOT NULL, tax_total REAL NOT NULL,
    grand_total REAL NOT NULL, notes TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS invoice_items(
    id INTEGER PRIMARY KEY AUTOINCREMENT, invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    item_id INTEGER REFERENCES items(id), item_name TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity>0),
    unit_price REAL NOT NULL, tax_rate REAL NOT NULL, line_total REAL NOT NULL);
  CREATE TABLE IF NOT EXISTS payments(
    id INTEGER PRIMARY KEY AUTOINCREMENT, invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    amount_paid REAL NOT NULL CHECK(amount_paid>0),
    payment_method TEXT NOT NULL CHECK(payment_method IN ('UPI','CARD','CASH','BANK_TRANSFER')),
    paid_at TEXT NOT NULL, reference_no TEXT);
  `);
  return db;
}
const g = globalThis as unknown as { __billingDb?: Database.Database };
export const db: Database.Database = g.__billingDb ?? (g.__billingDb = init());
