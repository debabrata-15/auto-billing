import { db } from "@/lib/db";
import { saveItem, deleteItem } from "@/app/actions";
import { inr } from "@/lib/calc";
import Link from "next/link";
export const dynamic = "force-dynamic";

export default async function Items({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const rows = db.prepare("SELECT * FROM items ORDER BY name").all() as any[];
  const e = rows.find((r) => String(r.id) === edit);
  const inp = "border rounded px-3 py-1.5 w-full";
  return (
    <div className="grid md:grid-cols-3 gap-4">
      <form key={e?.id ?? "new"} action={saveItem} className="bg-white rounded-xl shadow p-4 space-y-2 h-fit">
        <h2 className="font-semibold">{e ? "Edit" : "Add"} Fee Item</h2>
        <input type="hidden" name="id" defaultValue={e?.id} />
        <input name="name" required placeholder="Name" defaultValue={e?.name} className={inp} />
        <input name="sku" placeholder="SKU" defaultValue={e?.sku} className={inp} />
        <input name="description" placeholder="Description" defaultValue={e?.description} className={inp} />
        <input name="unit_price" type="number" step="0.01" min="0" required placeholder="Unit price" defaultValue={e?.unit_price} className={inp} />
        <input name="tax_rate" type="number" step="0.01" min="0" placeholder="Tax % (e.g. 18)" defaultValue={e?.tax_rate ?? 0} className={inp} />
        <input name="stock_qty" type="number" placeholder="Stock (optional)" defaultValue={e?.stock_qty ?? ""} className={inp} />
        <button className="bg-indigo-600 text-white px-3 py-1.5 rounded">Save</button>
        {e && <Link href="/items" className="ml-3 text-sm text-slate-500">Cancel</Link>}
      </form>
      <div className="md:col-span-2 bg-white rounded-xl shadow p-4">
        <table className="w-full text-sm"><tbody>{rows.map((r) => (
          <tr key={r.id} className="border-b"><td className="py-2"><b>{r.name}</b> <span className="text-slate-400">{r.sku}</span></td>
            <td>{inr(r.unit_price)}</td><td>{r.tax_rate}% tax</td>
            <td className="text-right whitespace-nowrap"><Link className="text-indigo-600 mr-3" href={`/items?edit=${r.id}`}>Edit</Link>
              <form action={deleteItem.bind(null, r.id)} className="inline"><button className="text-red-600">Delete</button></form></td></tr>))}
        </tbody></table>
      </div>
    </div>
  );
}
