import { getDashboard } from "@/lib/billing";
import { inr } from "@/lib/calc";
import Charts from "@/components/Charts";
import InvoiceTable from "@/components/InvoiceTable";
import SeedButton from "@/components/SeedButton";
export const dynamic = "force-dynamic";

export default function Dashboard() {
  const d = getDashboard();
  const cnt = (s: string) => d.byStatus.find((x) => x.status === s)?.count ?? 0;
  const total = d.byStatus.reduce((a, b) => a + b.count, 0);
  const cards = [
    ["Total Billed", inr(d.billed), "text-indigo-600", "Excludes drafts"],
    ["Collected", inr(d.collected), "text-green-600", "From recorded payments"],
    ["Outstanding", inr(d.outstanding), "text-red-600", `${cnt("OVERDUE")} overdue`],
    ["Total Invoices", String(total), "text-slate-800", `${cnt("PAID")} paid · ${cnt("SENT")} sent · ${cnt("DRAFT")} draft · ${cnt("OVERDUE")} overdue`],
  ];
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center"><h1 className="text-2xl font-bold">Dashboard</h1><SeedButton /></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(([t, v, c, sub]) => (
          <div key={t} className="bg-white rounded-xl shadow p-4"><div className="text-sm text-slate-500">{t}</div>
            <div className={`text-2xl font-bold ${c}`}>{v}</div><div className="text-xs text-slate-400">{sub}</div></div>))}
      </div>
      <Charts monthly={d.monthly} byStatus={d.byStatus} />
      <InvoiceTable rows={d.invoices} />
    </div>
  );
}
