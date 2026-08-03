"use client";

import { Wallet2, Github, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-violet-950 text-violet-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-hero-gradient flex items-center justify-center">
                <Wallet2 className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-700 text-lg text-white">FinLedge</span>
            </div>
            <p className="text-sm text-violet-300 leading-relaxed">
              Track it. Understand it. Own it. A modern expense tracking
              system built with Python, FastAPI, Neon Postgres, and Next.js.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Product</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#abilities" className="hover:text-white transition-colors">Abilities</a></li>
              <li><a href="#preview" className="hover:text-white transition-colors">Dashboard Preview</a></li>
              <li><a href="#working" className="hover:text-white transition-colors">How It Works</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Project</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="https://github.com/26FajarRizwan" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub Repository</a></li>
              <li><a href="/login" className="hover:text-white transition-colors">Sign In</a></li>
              <li><a href="/login?mode=signup" className="hover:text-white transition-colors">Create Account</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Connect</h4>
            <div className="flex items-center gap-3">
              <a href="https://github.com/26FajarRizwan" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-violet-400">
          <p>© {year} FinLedge. Built by Fajar Rizwan for Auspify Task 5. All rights reserved.</p>
          <p>Released under the MIT License.</p>
        </div>
      </div>
    </footer>
  );
}
