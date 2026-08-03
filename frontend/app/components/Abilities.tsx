"use client";

import { PlusCircle, Tags, Database, PieChart, TrendingUp } from "lucide-react";

const abilities = [
  {
    icon: PlusCircle,
    label: "Expense Recording",
    stat: "< 5 sec",
    sub: "to log a new expense",
    bg: "bg-finledge-purple",
  },
  {
    icon: Tags,
    label: "Category Management",
    stat: "8+",
    sub: "smart default categories",
    bg: "bg-finledge-orange",
  },
  {
    icon: Database,
    label: "Data Storage",
    stat: "CSV + SQL",
    sub: "Neon Postgres backend",
    bg: "bg-finledge-blue",
  },
  {
    icon: TrendingUp,
    label: "Monthly Reports",
    stat: "100%",
    sub: "auto-generated summaries",
    bg: "bg-finledge-green",
  },
];

export default function Abilities() {
  return (
    <section id="abilities" className="max-w-7xl mx-auto px-6 lg:px-10 -mt-2 pb-4">
      <div className="text-center mb-10">
        <h2 className="font-display font-700 text-3xl md:text-4xl text-violet-950 mb-3">
          Everything Your Wallet Wishes You Knew
        </h2>
        <p className="text-lg text-violet-950/60 max-w-2xl mx-auto">
          Four core abilities power the entire FinLedge system, from a single
          terminal command to a live web dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {abilities.map((a, i) => (
          <div
            key={a.label}
            className="glass-card rounded-2xl p-6 shadow-card hover:shadow-glass hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`w-12 h-12 rounded-xl ${a.bg} flex items-center justify-center mb-4 shadow-md`}>
              <a.icon className="w-6 h-6 text-white" strokeWidth={2.2} />
            </div>
            <div className="font-display font-700 text-2xl text-violet-950 mb-1">{a.stat}</div>
            <div className="text-[15px] font-semibold text-violet-950/90 mb-0.5">{a.label}</div>
            <div className="text-sm text-violet-950/50">{a.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
