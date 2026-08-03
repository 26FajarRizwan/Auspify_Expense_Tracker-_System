"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from "recharts";

const categoryData = [
  { name: "Food & Dining", value: 42, color: "#f97316" },
  { name: "Transport", value: 22, color: "#3b82f6" },
  { name: "Shopping", value: 18, color: "#a855f7" },
  { name: "Bills", value: 18, color: "#22c55e" },
];

const weeklyData = [
  { day: "Mon", amount: 1200 },
  { day: "Tue", amount: 2100 },
  { day: "Wed", amount: 800 },
  { day: "Thu", amount: 3400 },
  { day: "Fri", amount: 1900 },
  { day: "Sat", amount: 2600 },
  { day: "Sun", amount: 1500 },
];

const recentExpenses = [
  { title: "Grocery Run", category: "Food & Dining", amount: "Rs 4,200", date: "21 Jul", status: "Recorded" },
  { title: "Uber to Campus", category: "Transport", amount: "Rs 650", date: "20 Jul", status: "Recorded" },
  { title: "Electricity Bill", category: "Bills & Utilities", amount: "Rs 8,900", date: "18 Jul", status: "Recorded" },
];

export default function PreviewPanels() {
  return (
    <section id="preview" className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
      <div className="text-center mb-10">
        <h2 className="font-display font-700 text-3xl md:text-4xl text-violet-950 mb-3">
          Your Spending, At a Glance
        </h2>
        <p className="text-lg text-violet-950/60 max-w-2xl mx-auto">
          A live preview of the FinLedge dashboard — the same panels you get
          the moment you log in.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Panel 1: Category Allocation Donut */}
        <div className="glass-card rounded-2xl p-6 shadow-card">
          <h3 className="font-display font-600 text-lg text-violet-950 mb-4">Spending Allocation</h3>
          <div className="flex items-center gap-6">
            <div className="w-40 h-40 relative shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center font-display font-700 text-xl text-violet-950">
                100%
              </div>
            </div>
            <div className="flex-1 space-y-2.5">
              {categoryData.map((c) => (
                <div key={c.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                    <span className="text-violet-950/70">{c.name}</span>
                  </div>
                  <span className="font-semibold text-violet-950">{c.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel 2: Weekly Spend Bar Chart */}
        <div className="glass-card rounded-2xl p-6 shadow-card">
          <h3 className="font-display font-600 text-lg text-violet-950 mb-4">Weekly Spend Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#7c3aed99" }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "#7c3aed10" }} contentStyle={{ borderRadius: 12, border: "1px solid #ede9fe" }} />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} fill="#7c3aed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Panel 3: Recent Expenses Table */}
      <div className="glass-card rounded-2xl p-6 shadow-card overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-600 text-lg text-violet-950">Recent Expenses</h3>
          <span className="text-sm text-violet-950/50">Page 1 of 12</span>
        </div>
        <table className="w-full text-left text-sm min-w-[500px]">
          <thead>
            <tr className="text-violet-950/50 border-b border-violet-100">
              <th className="pb-3 font-medium">Title</th>
              <th className="pb-3 font-medium">Category</th>
              <th className="pb-3 font-medium">Amount</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentExpenses.map((row) => (
              <tr key={row.title} className="border-b border-violet-50 last:border-0">
                <td className="py-3.5 font-medium text-violet-950">{row.title}</td>
                <td className="py-3.5">
                  <span className="bg-violet-100 text-finledge-purple text-xs font-semibold px-2.5 py-1 rounded-full">
                    {row.category}
                  </span>
                </td>
                <td className="py-3.5 text-violet-950/80">{row.amount}</td>
                <td className="py-3.5 text-violet-950/60">{row.date}</td>
                <td className="py-3.5">
                  <span className="bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
