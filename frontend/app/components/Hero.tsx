"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero-gradient">
      {/* ambient floating shapes */}
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float" />
      <div
        className="absolute top-40 -right-10 w-80 h-80 bg-cyan-300/20 rounded-full blur-3xl animate-float"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="relative max-w-5xl mx-auto px-6 pt-24 pb-28 text-center">
        <div className="inline-flex items-center gap-2 bg-white/15 border border-white/20 text-white/90 text-sm font-medium px-4 py-1.5 rounded-full mb-6 animate-fade-up">
          <Sparkles className="w-4 h-4" />
          Built for Auspify Task 5 — Expense Tracker System
        </div>

        <h1
          className="font-display font-700 text-5xl md:text-7xl text-white tracking-tight leading-[1.05] mb-6 animate-fade-up"
          style={{ animationDelay: "0.1s" }}
        >
          FinLedge
        </h1>

        <p
          className="text-xl md:text-2xl font-display font-500 text-violet-100 mb-6 animate-fade-up"
          style={{ animationDelay: "0.2s" }}
        >
          Track it. Understand it. Own it.
        </p>

        <p
          className="max-w-2xl mx-auto text-lg text-violet-100/90 leading-relaxed mb-10 animate-fade-up"
          style={{ animationDelay: "0.3s" }}
        >
          FinLedge is a full-stack expense tracking system that turns every rupee you
          spend into a clear, visual story. Log an expense in seconds, watch it sort
          itself into the right category, and get monthly reports that actually tell
          you where your money went — backed by a real Python engine, a secure
          Neon Postgres database, and a live dashboard you can check from anywhere.
        </p>

        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up"
          style={{ animationDelay: "0.4s" }}
        >
          <Link
            href="/login?mode=signup"
            className="group inline-flex items-center gap-2 bg-white text-finledge-purple font-semibold text-[15px] px-7 py-3.5 rounded-xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
          >
            Start Tracking Free
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a
            href="#preview"
            className="inline-flex items-center gap-2 text-white font-semibold text-[15px] px-7 py-3.5 rounded-xl border border-white/30 hover:bg-white/10 transition-all"
          >
            See the Dashboard
          </a>
        </div>
      </div>

      {/* wave divider */}
      <svg
        className="relative block w-full"
        viewBox="0 0 1440 80"
        fill="none"
        preserveAspectRatio="none"
        style={{ height: "60px" }}
      >
        <path d="M0 40L60 35C120 30 240 20 360 22C480 24 600 38 720 44C840 50 960 48 1080 40C1200 32 1320 18 1380 11L1440 4V80H0V40Z" fill="#f7f5fc" />
      </svg>
    </section>
  );
}
