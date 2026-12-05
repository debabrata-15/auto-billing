import { db } from "@/lib/db";
import { inr } from "@/lib/calc";
import { notFound } from "next/navigation";
import { recordPaymentAction } from "@/app/actions";
import PrintButton from "@/components/PrintButton";
import { badge } from "@/components/InvoiceTable";
export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = db.prepare("SELECT i.*, c.name cname, c.email, c.phone, c.billing_address FROM invoices i JOIN customers c ON c.id=i.customer_id WHERE i.id=?").get(+id) as any;
  if (!inv) notFound();
  const lines = db.prepare("SELECT * FROM invoice_items WHERE invoice_id=?").all(inv.id) as any[];
  const pays = db.prepare("SELECT * FROM payments WHERE invoice_id=? ORDER BY paid_at").all(inv.id) as any[];
  const paid = pays.reduce((a, p) => a + p.amount_paid, 0);
  const bal = Math.round((inv.grand_total - paid) * 100) / 100;
  return (
    <div className="bg-white rounded-xl shadow p-6 max-w-3xl mx-auto space-y-4">
      <div className="flex justify-between"><div><h1 className="text-2xl font-bold">Fee Invoice</h1>
        <div className="text-slate-500">{inv.invoice_number}</div></div>
        <div className="text-right"><span className={`px-2 py-0.5 rounded-full text-xs ${badge[inv.status]}`}>{inv.status}</span>
          <div className="text-sm">Issued {inv.issue_date}<br />Due {inv.due_date}</div></div></div>
      <div className="text-sm"><b>{inv.cname}</b><br />{inv.billing_address}<br />{inv.email} {inv.phone}</div>
      <table className="w-full text-sm"><thead><tr className="border-b text-left"><th>Item</th><th>Qty</th><th>Rate</th><th>Tax</th><th className="text-right">Amount</th></tr></thead>
        <tbody>{lines.map((l) => <tr key={l.id} className="border-b"><td className="py-1">{l.item_name}</td><td>{l.quantity}</td>
          <td>{inr(l.unit_price)}</td><td>{l.tax_rate}%</td><td className="text-right">{inr(l.line_total)}</td></tr>)}</tbody></table>
      <div className="text-right text-sm space-y-1">
        <div>Subtotal {inr(inv.subtotal)}</div><div>Discount −{inr(inv.discount_amount)}</div><div>Tax {inr(inv.tax_total)}</div>
        <div className="text-lg font-bold">Total {inr(inv.grand_total)}</div>
        <div className="text-green-700">Paid {inr(paid)}</div><div className="font-semibold">Balance {inr(bal)}</div></div>
      {inv.notes && <p className="text-sm text-slate-500">Notes: {inv.notes}</p>}
      {pays.length > 0 && <div className="text-sm"><b>Payments</b>{pays.map((p) => <div key={p.id}>{p.paid_at.slice(0, 10)} · {p.payment_method} · {inr(p.amount_paid)} {p.reference_no}</div>)}</div>}
      {bal > 0 && (
        <form action={recordPaymentAction} className="print:hidden flex flex-wrap gap-2 border-t pt-3">
          <input type="hidden" name="invoice_id" value={inv.id} />
          <input name="amount" type="number" step="0.01" max={bal} defaultValue={bal} className="border rounded px-2 py-1 w-32" />
          <select name="method" className="border rounded px-2">{["UPI", "CARD", "CASH", "BANK_TRANSFER"].map((m) => <option key={m}>{m}</option>)}</select>
          <input name="reference" placeholder="Reference no." className="border rounded px-2 py-1" />
          <button className="bg-green-600 text-white px-3 py-1 rounded">Record Payment</button></form>)}
      <PrintButton />
    </div>
  );
}
