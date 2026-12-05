"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { setStatusAction, markPaidAction } from "@/app/actions";
import { inr } from "@/lib/calc";

export const badge: Record<string, string> = {
  PAID: "bg-green-100 text-green-700", SENT: "bg-blue-100 text-blue-700",
  DRAFT: "bg-slate-200 text-slate-700", OVERDUE: "bg-red-100 text-red-700",
};
export default function InvoiceTable({ rows }: { rows: any[] }) {
  const [q, setQ] = useState(""); const [st, setSt] = useState("ALL"); const [pending, start] = useTransition();
  const shown = rows.filter((r) => (st === "ALL" || r.status === st) &&
    (r.invoice_number + " " + r.customer_name).toLowerCase().includes(q.toLowerCase())).slice(0, 50);
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <div className="flex flex-wrap gap-2 mb-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search invoice # or student…" className="border rounded px-3 py-1 flex-1 min-w-48" />
        <select value={st} onChange={(e) => setSt(e.target.value)} className="border rounded px-2">
          {["ALL", "DRAFT", "SENT", "PAID", "OVERDUE"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-left text-slate-500 border-b">
          {["Invoice", "Student", "Due", "Total", "Paid", "Status", "Actions"].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
        <tbody>{shown.map((r) => (
          <tr key={r.id} className="border-b last:border-0">
            <td className="py-2 pr-3"><Link className="text-indigo-600 hover:underline" href={`/invoices/${r.id}`}>{r.invoice_number}</Link></td>
            <td className="pr-3">{r.customer_name}</td><td className="pr-3">{r.due_date}</td>
            <td className="pr-3">{inr(r.grand_total)}</td><td className="pr-3">{inr(r.paid)}</td>
            <td className="pr-3"><span className={`px-2 py-0.5 rounded-full text-xs ${badge[r.status]}`}>{r.status}</span></td>
            <td className="space-x-2 whitespace-nowrap">
              {r.status === "DRAFT" && <button disabled={pending} className="text-blue-600" onClick={() => start(() => setStatusAction(r.id, "SENT"))}>Send</button>}
              {r.status !== "PAID" && <button disabled={pending} className="text-green-600" onClick={() => start(() => markPaidAction(r.id))}>Mark as Paid</button>}
              <Link className="text-slate-500" href={`/invoices/${r.id}`}>View</Link>
            </td>
          </tr>))}
          {!shown.length && <tr><td colSpan={7} className="py-6 text-center text-slate-400">No invoices</td></tr>}
        </tbody></table></div>
    </div>
  );
}
