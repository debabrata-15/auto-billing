"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import * as B from "@/lib/billing";

const done = () => revalidatePath("/", "layout");
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function saveCustomer(f: FormData) {
  const id = Number(f.get("id")) || 0;
  const v = [s(f, "name"), s(f, "email"), s(f, "phone"), s(f, "billing_address")];
  if (!v[0]) return;
  if (id) db.prepare("UPDATE customers SET name=?,email=?,phone=?,billing_address=? WHERE id=?").run(...v, id);
  else db.prepare("INSERT INTO customers(name,email,phone,billing_address) VALUES(?,?,?,?)").run(...v);
  done();
}
export async function deleteCustomer(id: number) {
  try { db.prepare("DELETE FROM customers WHERE id=?").run(id); } catch { /* has invoices: FK blocks delete */ }
  done();
}
export async function saveItem(f: FormData) {
  const id = Number(f.get("id")) || 0;
  const stock = s(f, "stock_qty");
  const v = [s(f, "sku") || null, s(f, "name"), s(f, "description"), Math.max(0, Number(f.get("unit_price")) || 0),
    Math.max(0, Number(f.get("tax_rate")) || 0), stock === "" ? null : Math.floor(Number(stock))];
  if (!v[1]) return;
  try {
    if (id) db.prepare("UPDATE items SET sku=?,name=?,description=?,unit_price=?,tax_rate=?,stock_qty=? WHERE id=?").run(...v, id);
    else db.prepare("INSERT INTO items(sku,name,description,unit_price,tax_rate,stock_qty) VALUES(?,?,?,?,?,?)").run(...v);
  } catch { /* duplicate SKU */ }
  done();
}
export async function deleteItem(id: number) {
  db.prepare("DELETE FROM items WHERE id=?").run(id); // invoice_items keep their snapshot; item_id may dangle only if FK allows
  done();
}
export async function createInvoiceAction(inp: B.InvoiceInput): Promise<{ id?: number; error?: string }> {
  try { const id = B.createInvoice(inp); done(); return { id }; }
  catch (e: any) { return { error: e.message }; }
}
export async function setStatusAction(id: number, st: B.Status) { B.setStatus(id, st); done(); }
export async function markPaidAction(id: number) { B.markPaid(id); done(); }
export async function recordPaymentAction(f: FormData) {
  try { B.recordPayment(Number(f.get("invoice_id")), Number(f.get("amount")), s(f, "method"), s(f, "reference")); } catch {}
  done();
}
export async function seedAction() { const m = B.seedDemo(); done(); return m; }
