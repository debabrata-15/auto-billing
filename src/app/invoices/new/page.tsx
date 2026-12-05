import { db } from "@/lib/db";
import NewInvoiceForm from "./Form";
export const dynamic = "force-dynamic";
export default function Page() {
  const customers = db.prepare("SELECT id,name FROM customers ORDER BY name").all() as any[];
  const items = db.prepare("SELECT id,name,unit_price,tax_rate FROM items ORDER BY name").all() as any[];
  return <NewInvoiceForm customers={customers} items={items} />;
}
