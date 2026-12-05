import { db } from "./db";
import { calc, r2 } from "./calc";

export type Status = "DRAFT" | "SENT" | "PAID" | "OVERDUE";
export type InvoiceInput = {
  customer_id: number; issue_date: string; due_date: string; discount: number; notes?: string;
  status?: Status; lines: { item_id: number; quantity: number }[];
};

export function createInvoice(inp: InvoiceInput): number {
  if (!inp.lines.length) throw new Error("Add at least one item");
  return db.transaction(() => {
    // Prices come from the DB, never from the client; snapshot them onto the invoice rows.
    const lines = inp.lines.map((l) => {
      const it = db.prepare("SELECT * FROM items WHERE id=?").get(l.item_id) as any;
      const q = Math.floor(Number(l.quantity));
      if (!it || !(q >= 1)) throw new Error("Invalid line item");
      return { item_id: it.id as number, item_name: it.name as string, quantity: q, unit_price: it.unit_price as number, tax_rate: it.tax_rate as number };
    });
    const t = calc(lines, inp.discount);
    const year = inp.issue_date.slice(0, 4);
    const last = db.prepare("SELECT invoice_number n FROM invoices WHERE invoice_number LIKE ? ORDER BY invoice_number DESC LIMIT 1").get(`INV-${year}-%`) as any;
    const seq = last ? parseInt(last.n.split("-")[2], 10) + 1 : 1;
    const num = `INV-${year}-${String(seq).padStart(4, "0")}`;
    const id = Number(db.prepare(
      "INSERT INTO invoices(invoice_number,customer_id,issue_date,due_date,status,discount_amount,subtotal,tax_total,grand_total,notes) VALUES(?,?,?,?,?,?,?,?,?,?)"
    ).run(num, inp.customer_id, inp.issue_date, inp.due_date, inp.status ?? "DRAFT", t.discount, t.subtotal, t.tax_total, t.grand_total, inp.notes ?? "").lastInsertRowid);
    const ins = db.prepare("INSERT INTO invoice_items(invoice_id,item_id,item_name,quantity,unit_price,tax_rate,line_total) VALUES(?,?,?,?,?,?,?)");
    lines.forEach((l, i) => ins.run(id, l.item_id, l.item_name, l.quantity, l.unit_price, l.tax_rate, t.lineTotals[i]));
    return id;
  })();
}

export const paidSoFar = (id: number): number =>
  (db.prepare("SELECT COALESCE(SUM(amount_paid),0) s FROM payments WHERE invoice_id=?").get(id) as any).s;

export function recordPayment(invoice_id: number, amount: number, method: string, ref = "", paidAt?: string) {
  db.transaction(() => {
    const inv = db.prepare("SELECT grand_total FROM invoices WHERE id=?").get(invoice_id) as any;
    if (!inv) throw new Error("Invoice not found");
    const bal = r2(inv.grand_total - paidSoFar(invoice_id));
    amount = r2(amount);
    if (!(amount > 0) || amount > bal) throw new Error("Amount must be > 0 and ≤ balance");
    db.prepare("INSERT INTO payments(invoice_id,amount_paid,payment_method,paid_at,reference_no) VALUES(?,?,?,?,?)")
      .run(invoice_id, amount, method, paidAt ?? new Date().toISOString(), ref);
    if (amount >= bal) db.prepare("UPDATE invoices SET status='PAID' WHERE id=?").run(invoice_id);
    else db.prepare("UPDATE invoices SET status='SENT' WHERE id=? AND status='DRAFT'").run(invoice_id);
  })();
}

export function markPaid(id: number, paidAt?: string) {
  const inv = db.prepare("SELECT grand_total FROM invoices WHERE id=?").get(id) as any;
  if (!inv) return;
  const bal = r2(inv.grand_total - paidSoFar(id));
  if (bal > 0) recordPayment(id, bal, "CASH", "", paidAt);
  else db.prepare("UPDATE invoices SET status='PAID' WHERE id=?").run(id);
}

export const setStatus = (id: number, s: Status) => db.prepare("UPDATE invoices SET status=? WHERE id=?").run(s, id);
export const refreshOverdue = () => db.exec("UPDATE invoices SET status='OVERDUE' WHERE status='SENT' AND due_date < date('now')");

export function listInvoices() {
  return db.prepare(`SELECT i.*, c.name customer_name,
    (SELECT COALESCE(SUM(amount_paid),0) FROM payments p WHERE p.invoice_id=i.id) paid
    FROM invoices i JOIN customers c ON c.id=i.customer_id ORDER BY i.issue_date DESC, i.id DESC`).all() as any[];
}

export function getDashboard() {
  refreshOverdue();
  const one = (sql: string) => (db.prepare(sql).get() as any).v as number;
  const billed = one("SELECT COALESCE(SUM(grand_total),0) v FROM invoices WHERE status!='DRAFT'");
  const collected = one("SELECT COALESCE(SUM(amount_paid),0) v FROM payments");
  const byStatus = db.prepare("SELECT status, COUNT(*) count FROM invoices GROUP BY status").all() as { status: string; count: number }[];
  const b = db.prepare("SELECT substr(issue_date,1,7) m, SUM(grand_total) v FROM invoices WHERE status!='DRAFT' GROUP BY m").all() as any[];
  const c = db.prepare("SELECT substr(paid_at,1,7) m, SUM(amount_paid) v FROM payments GROUP BY m").all() as any[];
  const months = [...new Set([...b.map((x) => x.m), ...c.map((x) => x.m)])].sort();
  const monthly = months.map((m) => ({
    month: m, billed: b.find((x) => x.m === m)?.v ?? 0, collected: c.find((x) => x.m === m)?.v ?? 0,
  }));
  return { billed, collected, outstanding: r2(billed - collected), byStatus, monthly, invoices: listInvoices() };
}

export function seedDemo(): string {
  if ((db.prepare("SELECT COUNT(*) c FROM customers").get() as any).c > 0) return "Skipped: data already exists";
  const day = (off: number) => { const x = new Date(); x.setDate(x.getDate() - off); return x.toISOString().slice(0, 10); };
  const cIns = db.prepare("INSERT INTO customers(name,email,phone,billing_address) VALUES(?,?,?,?)");
  const cust = [
    ["Aarav Sharma", "aarav@student.edu", "9830011111", "12 Park Street, Kolkata"],
    ["Diya Banerjee", "diya@student.edu", "9830022222", "45 Salt Lake, Kolkata"],
    ["Rohan Das", "rohan@student.edu", "9830033333", "8 Howrah Maidan, Howrah"],
    ["Sneha Roy", "sneha@student.edu", "9830044444", "21 Dumdum Road, Kolkata"],
    ["Imran Khan", "imran@student.edu", "9830055555", "3 Garden Reach, Kolkata"],
  ].map((x) => Number(cIns.run(...x).lastInsertRowid));
  const iIns = db.prepare("INSERT INTO items(sku,name,description,unit_price,tax_rate) VALUES(?,?,?,?,?)");
  const items = [
    ["TUI-SEM", "Semester Tuition Fee", "Per semester", 45000, 0],
    ["EXM-FEE", "Examination Fee", "End-sem exams", 2500, 0],
    ["LIB-FEE", "Library Fee", "Annual", 1500, 5],
    ["HST-FEE", "Hostel Fee", "Per term", 18000, 12],
    ["LAB-FEE", "Laboratory Fee", "Per semester", 3500, 18],
  ].map((x) => Number(iIns.run(...x).lastInsertRowid));
  db.transaction(() => {
    for (let i = 0; i < 16; i++) {
      const draft = i % 6 === 5;
      const issue = day(i * 11);
      const id = createInvoice({
        customer_id: cust[i % 5], issue_date: issue, due_date: day(i * 11 - 15), discount: i % 4 === 0 ? 500 : 0,
        notes: "Demo invoice", status: draft ? "DRAFT" : "SENT",
        lines: [0, 1, 2].slice(0, (i % 3) + 1).map((k) => ({ item_id: items[(i + k) % 5], quantity: 1 })),
      });
      const paidAt = day(i * 11 - 5) + "T10:00:00.000Z";
      if (draft) continue;
      if (i % 3 === 0) markPaid(id, paidAt);
      else if (i % 4 === 1) {
        const g = (db.prepare("SELECT grand_total g FROM invoices WHERE id=?").get(id) as any).g;
        recordPayment(id, r2(g / 2), "UPI", "TXN" + (1000 + i), paidAt);
      }
    }
  })();
  refreshOverdue();
  return "Demo data loaded";
}
