"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../lib/api";
import { useAuthGuard } from "../lib/useAuthGuard";
import Sidebar from "../components/Sidebar";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from "recharts";
import { Wallet, Receipt, TrendingUp, TrendingDown, Tag as TagIcon, Plus, PiggyBank } from "lucide-react";
import { useRouter } from "next/navigation";
import { auth } from "../lib/api";

type Expense = {
  id: string;
  title: string;
  amount: number;
  expense_date: string;
  payment_method: string;
  categories?: { name: string; color: string };
};

type Summary = {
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

export default function Dashboard() {
  const router = useRouter();
  const { user, ready } = useAuthGuard();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [exp, sum] = await Promise.all([
        apiFetch("/api/expenses?limit=20"),
        apiFetch("/api/reports/summary"),
      ]);
      setExpenses(exp);
      setSummary(sum);
    } catch (e: any) {
      setError(e.message || "Could not reach the FinLedge API. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (ready) loadData();
  }, [ready]);

  function handleLogout() {
    auth.logout();
    router.push("/");
  }

  if (!ready || !user) return null;

  return (
    <div className="flex min-h-screen bg-finledge-bg">
      <Sidebar onLogout={handleLogout} />

      <main className="flex-1 px-6 lg:px-10 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-700 text-2xl text-violet-950">Dashboard</h1>
            <p className="text-violet-950/50 text-sm mt-1">
              Welcome back, {user.full_name || user.email?.split("@")[0]}
            </p>
          </div>
          <Link
            href="/dashboard/add"
            className="flex items-center gap-2 bg-hero-gradient text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-glass hover:brightness-110 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </Link>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {summary && summary.budget === 0 && (
          <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-700 text-sm px-4 py-3 rounded-xl flex items-center justify-between">
            <span>You haven't set a budget for this month yet — set it to track profit/loss.</span>
            <Link href="/dashboard/settings" className="font-semibold underline whitespace-nowrap ml-4">
              Set Budget
            </Link>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          <StatCard icon={PiggyBank} label="Total Budget (This Month)" value={summary ? `Rs ${summary.budget.toLocaleString()}` : "—"} bg="bg-finledge-purple" />
          <StatCard icon={Receipt} label="Total Spent" value={summary ? `Rs ${summary.total.toLocaleString()}` : "—"} bg="bg-finledge-orange" />
          <StatCard
            icon={summary && summary.status === "profit" ? TrendingUp : TrendingDown}
            label={summary?.status === "loss" ? "Overspent (Loss)" : "Remaining (Profit)"}
            value={summary ? `Rs ${Math.abs(summary.remaining).toLocaleString()}` : "—"}
            bg={summary?.status === "loss" ? "bg-red-500" : "bg-finledge-green"}
          />
          <StatCard icon={TagIcon} label="Top Category" value={summary?.top_category || "—"} bg="bg-finledge-blue" />
        </div>

        {/* Month comparison banner */}
        {summary && (
          <div className="glass-card rounded-2xl p-5 shadow-card mb-6 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${summary.trend === "up" ? "bg-red-100" : summary.trend === "down" ? "bg-green-100" : "bg-violet-100"}`}>
                {summary.trend === "up" ? (
                  <TrendingUp className="w-5 h-5 text-red-600" />
                ) : summary.trend === "down" ? (
                  <TrendingDown className="w-5 h-5 text-green-600" />
                ) : (
                  <Wallet className="w-5 h-5 text-finledge-purple" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-violet-950">
                  {summary.trend === "up" && `You spent ${Math.abs(summary.change_percent)}% more than last month`}
                  {summary.trend === "down" && `You spent ${Math.abs(summary.change_percent)}% less than last month`}
                  {summary.trend === "same" && "Same spending as last month"}
                </p>
                <p className="text-xs text-violet-950/50">
                  {summary.previous_month}: Rs {summary.previous_month_total.toLocaleString()} → {summary.month}: Rs {summary.total.toLocaleString()}
                </p>
              </div>
            </div>
            <Link href="/dashboard/reports" className="text-sm font-semibold text-finledge-purple hover:underline">
              View Full Report →
            </Link>
          </div>
        )}

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="glass-card rounded-2xl p-6 shadow-card">
            <h3 className="font-display font-600 text-lg text-violet-950 mb-4">Category Breakdown</h3>
            {summary && summary.breakdown.length > 0 ? (
              <div className="flex items-center gap-6">
                <div className="w-40 h-40 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={summary.breakdown} dataKey="total" nameKey="category" innerRadius={45} outerRadius={70} paddingAngle={3}>
                        {summary.breakdown.map((entry) => (
                          <Cell key={entry.category} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-2 max-h-40 overflow-y-auto">
                  {summary.breakdown.map((c) => (
                    <div key={c.category} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                        <span className="text-violet-950/70">{c.category}</span>
                      </div>
                      <span className="font-semibold text-violet-950">Rs {c.total.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-violet-950/40 text-sm py-10 text-center">No expenses recorded this month yet.</p>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 shadow-card">
            <h3 className="font-display font-600 text-lg text-violet-950 mb-4">Recent Expense Amounts</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={expenses.slice(0, 8).reverse().map((e) => ({ name: e.title.slice(0, 8), amount: e.amount }))}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#7c3aed99" }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#7c3aed10" }} contentStyle={{ borderRadius: 12, border: "1px solid #ede9fe" }} />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense table */}
        <div className="glass-card rounded-2xl p-6 shadow-card overflow-x-auto">
          <h3 className="font-display font-600 text-lg text-violet-950 mb-4">All Expenses</h3>
          {loading ? (
            <p className="text-violet-950/40 text-sm py-6 text-center">Loading...</p>
          ) : expenses.length === 0 ? (
            <p className="text-violet-950/40 text-sm py-6 text-center">No expenses yet — add your first one above.</p>
          ) : (
            <table className="w-full text-left text-sm min-w-[500px]">
              <thead>
                <tr className="text-violet-950/50 border-b border-violet-100">
                  <th className="pb-3 font-medium">Title</th>
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Payment</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((e) => (
                  <tr key={e.id} className="border-b border-violet-50 last:border-0">
                    <td className="py-3.5 font-medium text-violet-950">{e.title}</td>
                    <td className="py-3.5">
                      <span
                        className="text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          background: `${e.categories?.color || "#64748b"}20`,
                          color: e.categories?.color || "#64748b",
                        }}
                      >
                        {e.categories?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td className="py-3.5 text-violet-950/80">Rs {Number(e.amount).toLocaleString()}</td>
                    <td className="py-3.5 text-violet-950/60">{e.expense_date}</td>
                    <td className="py-3.5 text-violet-950/60 capitalize">{e.payment_method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, bg }: { icon: any; label: string; value: string; bg: string }) {
  return (
    <div className="glass-card rounded-2xl p-6 shadow-card">
      <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center mb-4 shadow-md`}>
        <Icon className="w-5 h-5 text-white" strokeWidth={2.2} />
      </div>
      <div className="font-display font-700 text-xl text-violet-950 mb-1 truncate">{value}</div>
      <div className="text-sm text-violet-950/50">{label}</div>
    </div>
  );
}
