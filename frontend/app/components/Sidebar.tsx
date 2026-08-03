"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, PlusCircle, Tags, BarChart3, Settings, Wallet2, LogOut } from "lucide-react";

const items = [
  { icon: LayoutGrid, label: "Dashboard", href: "/dashboard" },
  { icon: PlusCircle, label: "Add Expense", href: "/dashboard/add" },
  { icon: Tags, label: "Categories", href: "/dashboard/categories" },
  { icon: BarChart3, label: "Reports", href: "/dashboard/reports" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

export default function Sidebar({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-violet-950 text-violet-200 min-h-screen sticky top-0">
      <div className="flex items-center gap-2 px-6 py-6">
        <div className="w-9 h-9 rounded-xl bg-hero-gradient flex items-center justify-center">
          <Wallet2 className="w-5 h-5 text-white" />
        </div>
        <span className="font-display font-700 text-lg text-white">FinLedge</span>
      </div>

      <nav className="flex-1 px-4 space-y-1 mt-4">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                active
                  ? "bg-hero-gradient text-white shadow-glass"
                  : "hover:bg-white/5 text-violet-300"
              }`}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pb-6">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium text-violet-300 hover:bg-white/5 transition-colors"
        >
          <LogOut className="w-4.5 h-4.5" />
          Log Out
        </button>
      </div>
    </aside>
  );
}
