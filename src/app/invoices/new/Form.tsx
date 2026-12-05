"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createInvoiceAction } from "@/app/actions";
import { calc, inr } from "@/lib/calc";

type It = { id: number; name: string; unit_price: number; tax_rate: number };
const today = () => new Date().toISOString().slice(0, 10);
const plus = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export default function NewInvoiceForm({ customers, items }: { customers: { id: number; name: string }[]; items: It[] }) {
  const router = useRouter();
  const [cid, setCid] = useState(customers[0]?.id ?? 0);
  const [issue, setIssue] = useState(today()); const [due, setDue] = useState(plus(15));
  const [discount, setDiscount] = useState(0); const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "SENT">("DRAFT"); const [err, setErr] = useState("");
  const [lines, setLines] = useState<{ item_id: number; quantity: number }[]>([{ item_id: items[0]?.id ?? 0, quantity: 1 }]);
  const priced = lines.map((l) => ({ ...(items.find((i) => i.id === l.item_id) ?? { unit_price: 0, tax_rate: 0 }), quantity: l.quantity }));
  const t = calc(priced, discount); // preview only; server recalculates
  const set = (i: number, p: Partial<{ item_id: number; quantity: number }>) => setLines(lines.map((l, k) => (k === i ? { ...l, ...p } : l)));
  async function submit() {
    setErr("");
    const r = await createInvoiceAction({ customer_id: cid, issue_date: issue, due_date: due, discount, notes, status, lines });
    if (r.error) setErr(r.error); else router.push(`/invoices/${r.id}`);
  }
  const inp = "border rounded px-3 py-1.5";
  if (!customers.length || !items.length) return <p>Add at least one customer and one fee item first (or load demo data on the dashboard).</p>;
  return (
    <div className="bg-white rounded-xl shadow p-4 space-y-4 max-w-3xl">
      <h1 className="text-2xl font-bold">New Invoice</h1>
      <div className="grid grid-cols-2 gap-3">
        <select value={cid} onChange={(e) => setCid(+e.target.value)} className={inp + " col-span-2"}>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <label className="text-sm">Issue date<input type="date" value={issue} onChange={(e) => setIssue(e.target.value)} className={inp + " w-full"} /></label>
        <label className="text-sm">Due date<input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={inp + " w-full"} /></label>
      </div>
      {lines.map((l, i) => (
        <div key={i} className="flex gap-2 items-center">
          <select value={l.item_id} onChange={(e) => set(i, { item_id: +e.target.value })} className={inp + " flex-1"}>
            {items.map((it) => <option key={it.id} value={it.id}>{it.name} — {inr(it.unit_price)} ({it.tax_rate}%)</option>)}</select>
          <input type="number" min={1} value={l.quantity} onChange={(e) => set(i, { quantity: Math.max(1, +e.target.value) })} className={inp + " w-20"} />
          <span className="w-28 text-right">{inr(t.lineTotals[i])}</span>
          <button onClick={() => setLines(lines.filter((_, k) => k !== i))} disabled={lines.length === 1} className="text-red-600">✕</button>
        </div>))}
      <button onClick={() => setLines([...lines, { item_id: items[0].id, quantity: 1 }])} className="text-indigo-600">+ Add line</button>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">Discount (₹)<input type="number" min={0} value={discount} onChange={(e) => setDiscount(+e.target.value)} className={inp + " w-full"} /></label>
        <label className="text-sm">Status<select value={status} onChange={(e) => setStatus(e.target.value as any)} className={inp + " w-full"}><option>DRAFT</option><option>SENT</option></select></label>
        <input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} className={inp + " col-span-2"} />
      </div>
      <div className="bg-slate-50 rounded p-3 text-sm space-y-1 text-right">
        <div>Subtotal: {inr(t.subtotal)}</div><div>Discount: −{inr(t.discount)}</div><div>Tax: {inr(t.tax_total)}</div>
        <div className="text-lg font-bold">Grand total: {inr(t.grand_total)}</div></div>
      {err && <p className="text-red-600">{err}</p>}
      <button onClick={submit} className="bg-indigo-600 text-white px-4 py-2 rounded">Create Invoice</button>
    </div>
  );
}
