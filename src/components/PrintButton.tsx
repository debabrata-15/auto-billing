"use client";
export default function PrintButton() {
  return <button onClick={() => window.print()} className="print:hidden bg-slate-800 text-white px-3 py-1.5 rounded">🖨 Print / Save PDF</button>;
}
