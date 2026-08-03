"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, auth } from "../../lib/api";
import { useAuthGuard } from "../../lib/useAuthGuard";
import Sidebar from "../../components/Sidebar";
import { BarChart3, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

type Summary = {
  month: string;
  total: number;
  transaction_count: number;
  average_transaction: number;
  top_category: string | null;
  breakdown: { category: string; total: number; color: string }[];
  budget: number;
  remaining: number;
  status: "profit" | "loss";
  previous_month: string;
  previous_month_total: number;
  change_amount: number;
  change_percent: number;
  trend: "up" | "down" | "same";
};

type TrendPoint = { month: string; total: number };

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function ReportsPage() {
  const router = useRouter();
  const { user, ready } = useAuthGuard();
  const [month, setMonth] = useState(currentMonthStr());
  const [summary, setSummary] = useState<Summary | null>(null);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [sum, tr] = await Promise.all([
        apiFetch(`/api/reports/summary?month=${month}`),
        apiFetch("/api/reports/trend?months=6"),
      ]);
      setSummary(sum);
      setTrend(tr);
    } catch (e: any) {
      setError(e.message || "Could not load reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (ready) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, month]);

  function handleLogout() {
    auth.logout();
    router.push("/");
  }

  if (!ready || !user) return null;

  return (
    <div className="flex min-h-screen bg-finledge-bg">
      <Sidebar onLogout={handleLogout} />

      <main className="flex-1 px-6 lg:px-10 py-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-hero-gradient flex items-center justify-center shadow-glass">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display font-700 text-2xl text-violet-950">Monthly Report</h1>
              <p className="text-violet-950/50 text-sm">See how much you spent, saved, and how it compares.</p>
            </div>
          </div>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none bg-white"
          />
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
        )}

        {loading || !summary ? (
          <p className="text-violet-950/40 text-sm py-10 text-center">Loading report...</p>
        ) : (
          <>
            {/* Big profit/loss banner */}
            <div
              className={`rounded-2xl p-8 mb-6 text-white shadow-glass ${
                summary.status === "profit" ? "bg-gradient-to-br from-green-500 to-emerald-600" : "bg-gradient-to-br from-red-500 to-rose-600"
              }`}
            >
              <p className="text-sm font-medium opacity-90 mb-2">
                {summary.status === "profit" ? "You're in profit this month" : "You've overspent this month"}
              </p>
              <div className="flex items-baseline gap-3 mb-4">
                <span className="font-display font-700 text-4xl">Rs {Math.abs(summary.remaining).toLocaleString()}</span>
                <span className="text-sm opacity-80">{summary.status === "profit" ? "left over" : "over budget"}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="opacity-70">Budget Set</p>
                  <p className="font-semibold text-lg">Rs {summary.budget.toLocaleString()}</p>
                </div>
                <div>
                  <p className="opacity-70">Total Spent</p>
                  <p className="font-semibold text-lg">Rs {summary.total.toLocaleString()}</p>
                </div>
                <div>
                  <p className="opacity-70">Transactions</p>
                  <p className="font-semibold text-lg">{summary.transaction_count}</p>
                </div>
              </div>
            </div>

            {/* Month over month comparison */}
            <div className="glass-card rounded-2xl p-6 shadow-card mb-6">
              <h3 className="font-display font-600 text-lg text-violet-950 mb-4">Compared to Last Month</h3>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-violet-950/50 mb-1">{summary.previous_month}</p>
                    <p className="font-display font-700 text-xl text-violet-950">Rs {summary.previous_month_total.toLocaleString()}</p>
                  </div>
                  <div className="text-violet-950/30">→</div>
                  <div>
                    <p className="text-xs text-violet-950/50 mb-1">{summary.month}</p>
                    <p className="font-display font-700 text-xl text-violet-950">Rs {summary.total.toLocaleString()}</p>
                  </div>
                </div>
                <div
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm ${
                    summary.trend === "up" ? "bg-red-100 text-red-600" : summary.trend === "down" ? "bg-green-100 text-green-700" : "bg-violet-100 text-finledge-purple"
                  }`}
                >
                  {summary.trend === "up" && <TrendingUp className="w-4 h-4" />}
                  {summary.trend === "down" && <TrendingDown className="w-4 h-4" />}
                  {summary.trend === "same" && <Minus className="w-4 h-4" />}
                  {summary.trend === "same" ? "No change" : `${Math.abs(summary.change_percent)}% ${summary.trend === "up" ? "increase" : "decrease"}`}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 6 month trend bar chart */}
              <div className="glass-card rounded-2xl p-6 shadow-card">
                <h3 className="font-display font-600 text-lg text-violet-950 mb-4">Last 6 Months</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ede9fe" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7c3aed99" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#7c3aed99" }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: "#7c3aed10" }} contentStyle={{ borderRadius: 12, border: "1px solid #ede9fe" }} />
                    <Bar dataKey="total" radius={[8, 8, 0, 0]} fill="#7c3aed" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Category breakdown list */}
              <div className="glass-card rounded-2xl p-6 shadow-card">
                <h3 className="font-display font-600 text-lg text-violet-950 mb-4">Category Breakdown — {summary.month}</h3>
                {summary.breakdown.length === 0 ? (
                  <p className="text-violet-950/40 text-sm py-10 text-center">No expenses recorded for this month.</p>
                ) : (
                  <div className="space-y-3">
                    {summary.breakdown.map((c) => (
                      <div key={c.category}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                            <span className="text-violet-950/70">{c.category}</span>
                          </div>
                          <span className="font-semibold text-violet-950">Rs {c.total.toLocaleString()}</span>
                        </div>
                        <div className="w-full h-2 bg-violet-50 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${summary.total ? (c.total / summary.total) * 100 : 0}%`,
                              background: c.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
