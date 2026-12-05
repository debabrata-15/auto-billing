"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, PieChart, Pie, Cell } from "recharts";
const COLORS: Record<string, string> = { PAID: "#16a34a", SENT: "#2563eb", DRAFT: "#94a3b8", OVERDUE: "#dc2626" };
export default function Charts({ monthly, byStatus }: { monthly: any[]; byStatus: { status: string; count: number }[] }) {
  return (
    <div className="grid md:grid-cols-3 gap-4">
      <div className="md:col-span-2 bg-white rounded-xl shadow p-4">
        <h3 className="font-semibold mb-2">Billed vs Collected (monthly)</h3>
        <div className="h-64"><ResponsiveContainer>
          <BarChart data={monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Legend />
            <Bar dataKey="billed" fill="#6366f1" /><Bar dataKey="collected" fill="#16a34a" /></BarChart>
        </ResponsiveContainer></div>
      </div>
      <div className="bg-white rounded-xl shadow p-4">
        <h3 className="font-semibold mb-2">Invoice status</h3>
        <div className="h-64"><ResponsiveContainer>
          <PieChart><Pie data={byStatus} dataKey="count" nameKey="status" innerRadius={50} outerRadius={85} label>
            {byStatus.map((d) => <Cell key={d.status} fill={COLORS[d.status]} />)}</Pie><Tooltip /><Legend /></PieChart>
        </ResponsiveContainer></div>
      </div>
    </div>
  );
}
