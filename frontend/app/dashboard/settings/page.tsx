"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, auth } from "../../lib/api";
import { useAuthGuard } from "../../lib/useAuthGuard";
import Sidebar from "../../components/Sidebar";
import { Settings as SettingsIcon, PiggyBank, CheckCircle2, User as UserIcon } from "lucide-react";

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, ready } = useAuthGuard();
  const [month, setMonth] = useState(currentMonthStr());
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function loadBudget(m: string) {
    try {
      const data = await apiFetch(`/api/budget?month=${m}`);
      setAmount(data.amount ? String(data.amount) : "");
    } catch {
      setAmount("");
    }
  }

  useEffect(() => {
    if (ready) loadBudget(month);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, month]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiFetch("/api/budget", {
        method: "POST",
        body: JSON.stringify({ month, amount: parseFloat(amount || "0") }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      setError(err.message || "Could not save budget.");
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
            <SettingsIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-700 text-2xl text-violet-950">Settings</h1>
            <p className="text-violet-950/50 text-sm">Manage your account and monthly budget.</p>
          </div>
        </div>

        {/* Account info */}
        <div className="glass-card rounded-2xl p-6 shadow-card mb-6">
          <div className="flex items-center gap-3 mb-1">
            <UserIcon className="w-4 h-4 text-violet-950/50" />
            <h3 className="font-display font-600 text-base text-violet-950">Account</h3>
          </div>
          <p className="text-sm text-violet-950/60 mt-3">
            <span className="font-medium text-violet-950">Name:</span> {user.full_name || "—"}
          </p>
          <p className="text-sm text-violet-950/60 mt-1">
            <span className="font-medium text-violet-950">Email:</span> {user.email}
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
        )}
        {saved && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Budget saved!
          </div>
        )}

        {/* Budget setter */}
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 shadow-card">
          <div className="flex items-center gap-3 mb-1">
            <PiggyBank className="w-4 h-4 text-violet-950/50" />
            <h3 className="font-display font-600 text-base text-violet-950">Monthly Budget</h3>
          </div>
          <p className="text-sm text-violet-950/50 mt-2 mb-5">
            Set the total amount of money you have for a month. FinLedge subtracts every
            expense you log from this amount, and at the end of the month shows whether
            you came out ahead (profit) or spent more than you had (loss) — plus how it
            compares to the month before.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-sm font-medium text-violet-950/70 mb-1 block">Month</label>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-violet-950/70 mb-1 block">Budget Amount (Rs)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 50000"
                className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-hero-gradient text-white font-semibold text-sm py-3 rounded-xl shadow-glass hover:brightness-110 transition-all disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Budget"}
          </button>
        </form>
      </main>
    </div>
  );
}
