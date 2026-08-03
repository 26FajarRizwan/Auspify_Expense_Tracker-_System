"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, auth } from "../../lib/api";
import { useAuthGuard } from "../../lib/useAuthGuard";
import Sidebar from "../../components/Sidebar";
import { Tags, Plus, Trash2 } from "lucide-react";

const PALETTE = ["#8b5cf6", "#f97316", "#3b82f6", "#22c55e", "#ef4444", "#06b6d4", "#eab308", "#a855f7"];

export default function CategoriesPage() {
  const router = useRouter();
  const { user, ready } = useAuthGuard();
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState(PALETTE[0]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      setCategories(await apiFetch("/api/categories"));
    } catch (e: any) {
      setError(e.message || "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (ready) load();
  }, [ready]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await apiFetch("/api/categories", { method: "POST", body: JSON.stringify({ name, color }) });
      setName("");
      load();
    } catch (err: any) {
      setError(err.message || "Could not add category.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      load();
    } catch (err: any) {
      setError(err.message || "Could not delete category.");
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

      <main className="flex-1 px-6 lg:px-10 py-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-hero-gradient flex items-center justify-center shadow-glass">
            <Tags className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-700 text-2xl text-violet-950">Categories</h1>
            <p className="text-violet-950/50 text-sm">Organize your expenses into meaningful groups.</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
        )}

        <form onSubmit={handleAdd} className="glass-card rounded-2xl p-6 shadow-card mb-6">
          <h3 className="font-display font-600 text-base text-violet-950 mb-4">Add New Category</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Subscriptions"
              className="flex-1 border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
            />
            <div className="flex items-center gap-2">
              {PALETTE.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 ${color === c ? "border-violet-950" : "border-transparent"}`}
                  style={{ background: c }}
                  aria-label={`Choose color ${c}`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 bg-hero-gradient text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-glass hover:brightness-110 transition-all whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </form>

        <div className="glass-card rounded-2xl p-6 shadow-card">
          <h3 className="font-display font-600 text-base text-violet-950 mb-4">Your Categories</h3>
          {loading ? (
            <p className="text-violet-950/40 text-sm py-6 text-center">Loading...</p>
          ) : categories.length === 0 ? (
            <p className="text-violet-950/40 text-sm py-6 text-center">No categories yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between border border-violet-100 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full" style={{ background: c.color }} />
                    <span className="text-sm font-medium text-violet-950">{c.name}</span>
                  </div>
                  <button onClick={() => handleDelete(c.id)} className="text-violet-950/30 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
