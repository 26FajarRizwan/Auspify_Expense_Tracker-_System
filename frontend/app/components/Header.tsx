"use client";

import Link from "next/link";
import { Wallet2 } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full glass-card border-b border-violet-100 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 lg:px-10 py-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-hero-gradient flex items-center justify-center shadow-glass">
            <Wallet2 className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display font-700 text-xl tracking-tight text-violet-950">
            Fin<span className="text-finledge-purple">Ledge</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 font-medium text-[15px] text-violet-950/80">
          <a href="#abilities" className="hover:text-finledge-purple transition-colors">Abilities</a>
          <a href="#preview" className="hover:text-finledge-purple transition-colors">Dashboard Preview</a>
          <a href="#working" className="hover:text-finledge-purple transition-colors">How It Works</a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-[15px] font-semibold text-violet-950/80 hover:text-finledge-purple transition-colors px-3 py-2"
          >
            Log In
          </Link>
          <Link
            href="/login?mode=signup"
            className="text-[15px] font-semibold text-white bg-hero-gradient px-5 py-2.5 rounded-xl shadow-glass hover:brightness-110 transition-all"
          >
            Get Started Free
          </Link>
        </div>
      </div>
    </header>
  );
}
