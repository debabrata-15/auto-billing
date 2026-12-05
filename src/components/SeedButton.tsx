"use client";
import { useState, useTransition } from "react";
import { seedAction } from "@/app/actions";
export default function SeedButton() {
  const [msg, setMsg] = useState(""); const [p, start] = useTransition();
  return (
    <div className="flex items-center gap-3">
      {msg && <span className="text-sm text-slate-500">{msg}</span>}
      <button disabled={p} className="bg-indigo-600 text-white px-3 py-1.5 rounded hover:bg-indigo-700 disabled:opacity-50"
        onClick={() => start(async () => setMsg(await seedAction()))}>Load Sample Demo Data</button>
    </div>
  );
}
