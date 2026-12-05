import { db } from "@/lib/db";
import { saveCustomer, deleteCustomer } from "@/app/actions";
import Link from "next/link";
export const dynamic = "force-dynamic";

export default async function Customers({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const rows = db.prepare("SELECT * FROM customers ORDER BY name").all() as any[];
  const e = rows.find((r) => String(r.id) === edit);
  const inp = "border rounded px-3 py-1.5 w-full";
  return (
    <div className="grid md:grid-cols-3 gap-4">
      <form key={e?.id ?? "new"} action={saveCustomer} className="bg-white rounded-xl shadow p-4 space-y-2 h-fit">
        <h2 className="font-semibold">{e ? "Edit" : "Add"} Customer</h2>
        <input type="hidden" name="id" defaultValue={e?.id} />
        <input name="name" required placeholder="Name" defaultValue={e?.name} className={inp} />
        <input name="email" type="email" placeholder="Email" defaultValue={e?.email} className={inp} />
        <input name="phone" placeholder="Phone" defaultValue={e?.phone} className={inp} />
        <textarea name="billing_address" placeholder="Billing address" defaultValue={e?.billing_address} className={inp} />
        <button className="bg-indigo-600 text-white px-3 py-1.5 rounded">Save</button>
        {e && <Link href="/customers" className="ml-3 text-sm text-slate-500">Cancel</Link>}
      </form>
      <div className="md:col-span-2 bg-white rounded-xl shadow p-4">
        <table className="w-full text-sm"><tbody>{rows.map((r) => (
          <tr key={r.id} className="border-b"><td className="py-2"><b>{r.name}</b><div className="text-slate-500">{r.email} · {r.phone}</div></td>
            <td className="text-right whitespace-nowrap"><Link className="text-indigo-600 mr-3" href={`/customers?edit=${r.id}`}>Edit</Link>
              <form action={deleteCustomer.bind(null, r.id)} className="inline"><button className="text-red-600">Delete</button></form></td></tr>))}
        </tbody></table>
        <p className="text-xs text-slate-400 mt-2">Customers with invoices cannot be deleted.</p>
      </div>
    </div>
  );
}
