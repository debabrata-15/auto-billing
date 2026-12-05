import "./globals.css";
import Link from "next/link";
export const metadata = { title: "College Fee Billing" };
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body className="bg-slate-50 text-slate-800">
      <nav className="bg-indigo-700 text-white print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex gap-6 items-center">
          <b className="text-lg">🎓 Fee Billing</b>
          {[["/", "Dashboard"], ["/invoices/new", "New Invoice"], ["/customers", "Customers"], ["/items", "Fee Items"]].map(([h, t]) =>
            <Link key={h} href={h} className="hover:underline">{t}</Link>)}
        </div>
      </nav>
      <main className="max-w-6xl mx-auto p-4">{children}</main>
    </body></html>
  );
}
