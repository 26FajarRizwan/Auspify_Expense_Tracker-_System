"use client";

import { PlusCircle, Tags, Database, PieChart, CalendarCheck, GraduationCap, ListChecks } from "lucide-react";

const steps = [
  {
    icon: PlusCircle,
    title: "Add Expense Details",
    desc: "Record a title, amount, date, and payment method for every purchase — from the CLI or the web dashboard, since both share the same database.",
  },
  {
    icon: Tags,
    title: "Categorize Expenses",
    desc: "Every expense is sorted into a category like Food & Dining, Transport, Bills, or Shopping, so you always know where your spending is concentrated.",
  },
  {
    icon: Database,
    title: "Store in Database",
    desc: "The Python engine stores every record reliably in Neon Postgres (with CSV export support), so nothing is ever lost.",
  },
  {
    icon: PieChart,
    title: "Generate Summaries",
    desc: "FinLedge automatically totals your spend by category, calculates percentages, and highlights your top spending area.",
  },
  {
    icon: CalendarCheck,
    title: "Monthly Report",
    desc: "A full report — total spent, budget remaining, profit or loss, and comparison with last month — is generated automatically.",
  },
];

const skills = ["CSV and Database Handling", "Data Processing", "File Management"];
const features = ["Expense Recording", "Category Management", "Monthly Reports", "Data Storage"];

export default function HowItWorks() {
  return (
    <section id="working" className="bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <div className="text-center mb-16">
          <span className="inline-block text-sm font-semibold text-finledge-purple bg-violet-100 px-4 py-1.5 rounded-full mb-4">
            Auspify Task 5 — Advanced
          </span>
          <h2 className="font-display font-700 text-3xl md:text-4xl text-violet-950 mb-3">
            How FinLedge Works
          </h2>
          <p className="text-lg text-violet-950/60 max-w-2xl mx-auto">
            A Python application to record and analyze daily expenses, mapped out
            as the flow every expense follows from entry to report.
          </p>
        </div>

        {/* ===== FLOWCHART ===== */}
        {/* Desktop: horizontal flow with connecting line + arrows */}
        <div className="hidden lg:block relative mb-20">
          <div className="absolute top-8 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-finledge-purple via-finledge-purple to-finledge-purple/30" />
          <div className="grid grid-cols-5 gap-4 relative">
            {steps.map((s, i) => (
              <div key={s.title} className="flex flex-col items-center text-center px-2">
                <div className="relative z-10 w-16 h-16 rounded-full bg-hero-gradient flex items-center justify-center shadow-glass mb-5 ring-8 ring-white">
                  <s.icon className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
                {i < steps.length - 1 && (
                  <svg
                    className="absolute top-6 text-finledge-purple/60"
                    style={{ left: `calc(${(i + 1) * 20}% - 8px)` }}
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <path d="M2 8h10M8 3l5 5-5 5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <div className="text-xs font-mono text-finledge-purple/70 mb-1.5">STEP {i + 1}</div>
                <h3 className="font-display font-600 text-[15px] text-violet-950 mb-2 leading-snug">{s.title}</h3>
                <p className="text-[13px] text-violet-950/55 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile / tablet: vertical flow with connecting line */}
        <div className="lg:hidden relative mb-16 max-w-md mx-auto">
          <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-finledge-purple to-finledge-purple/20" />
          <div className="space-y-8">
            {steps.map((s, i) => (
              <div key={s.title} className="relative flex gap-5">
                <div className="relative z-10 w-16 h-16 shrink-0 rounded-full bg-hero-gradient flex items-center justify-center shadow-glass ring-8 ring-white">
                  <s.icon className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
                <div className="pt-2">
                  <div className="text-xs font-mono text-finledge-purple/70 mb-1">STEP {i + 1}</div>
                  <h3 className="font-display font-600 text-[15px] text-violet-950 mb-1.5">{s.title}</h3>
                  <p className="text-sm text-violet-950/55 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills + Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl p-8 bg-violet-950 text-white">
            <div className="flex items-center gap-2 mb-5">
              <GraduationCap className="w-5 h-5 text-violet-300" />
              <h3 className="font-display font-600 text-lg">Skills You Will Learn</h3>
            </div>
            <ul className="space-y-3">
              {skills.map((s) => (
                <li key={s} className="flex items-center gap-3 text-violet-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-finledge-orange" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl p-8 bg-hero-gradient text-white">
            <div className="flex items-center gap-2 mb-5">
              <ListChecks className="w-5 h-5 text-white/80" />
              <h3 className="font-display font-600 text-lg">Key Features</h3>
            </div>
            <ul className="space-y-3">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-violet-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
