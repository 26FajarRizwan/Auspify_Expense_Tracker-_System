"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, auth } from "../../lib/api";
import { useAuthGuard } from "../../lib/useAuthGuard";
import Sidebar from "../../components/Sidebar";
import { PlusCircle, CheckCircle2 } from "lucide-react";

export default function AddExpensePage() {
  const router = useRouter();
  const { user, ready } = useAuthGuard();
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "", amount: "", category_id: "", expense_date: "", payment_method: "cash", note: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (ready) {
      apiFetch("/api/categories").then(setCategories).catch(() => {});
    }
  }, [ready]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiFetch("/api/expenses", {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          amount: parseFloat(form.amount),
          category_id: form.category_id || undefined,
          expense_date: form.expense_date || undefined,
          payment_method: form.payment_method,
          note: form.note || undefined,
        }),
      });
      setSuccess(true);
      setForm({ title: "", amount: "", category_id: "", expense_date: "", payment_method: "cash", note: "" });
      setTimeout(() => setSuccess(false), 2500);
    } catch (err: any) {
      setError(err.message || "Could not add expense.");
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    auth.logout();
    router.push("/");
  }

  if (!ready || !user) return null;

  return (
    <div className="flex min-h-screen bg-finledge-bg">
      <Sidebar onLogout={handleLogout} />

      <main className="flex-1 px-6 lg:px-10 py-8 max-w-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-hero-gradient flex items-center justify-center shadow-glass">
            <PlusCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-700 text-2xl text-violet-950">Add Expense</h1>
            <p className="text-violet-950/50 text-sm">Log a new expense and it'll instantly appear on your dashboard.</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
        )}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Expense added successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-7 shadow-card space-y-4">
          <div>
            <label className="text-sm font-medium text-violet-950/70 mb-1 block">Title</label>
            <input
              required
              value={form.title}
              onChange={(ev) => setForm({ ...form, title: ev.target.value })}
              className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              placeholder="e.g. Lunch with friends"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-violet-950/70 mb-1 block">Amount</label>
            <input
              required
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(ev) => setForm({ ...form, amount: ev.target.value })}
              className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-violet-950/70 mb-1 block">Category</label>
            <select
              value={form.category_id}
              onChange={(ev) => setForm({ ...form, category_id: ev.target.value })}
              className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-violet-950/70 mb-1 block">Date</label>
              <input
                type="date"
                value={form.expense_date}
                onChange={(ev) => setForm({ ...form, expense_date: ev.target.value })}
                className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-violet-950/70 mb-1 block">Payment</label>
              <select
                value={form.payment_method}
                onChange={(ev) => setForm({ ...form, payment_method: ev.target.value })}
                className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank">Bank</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-violet-950/70 mb-1 block">Note (optional)</label>
            <textarea
              value={form.note}
              onChange={(ev) => setForm({ ...form, note: ev.target.value })}
              className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none resize-none"
              rows={2}
              placeholder="Any extra detail..."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-hero-gradient text-white font-semibold text-sm py-3 rounded-xl shadow-glass hover:brightness-110 transition-all disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Expense"}
          </button>
        </form>
      </main>
    </div>
  );
}
