"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { auth } from "../lib/api";
import { Wallet2, ArrowLeft } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const isSignup = params.get("mode") === "signup";

  const [mode, setMode] = useState(isSignup ? "signup" : "login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signup") {
        await auth.signup(email, password, fullName);
      } else {
        await auth.login(email, password);
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md relative">
        <Link href="/" className="absolute top-6 left-6 text-violet-950/40 hover:text-violet-950 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <div className="flex flex-col items-center mb-8 mt-4">
          <div className="w-12 h-12 rounded-2xl bg-hero-gradient flex items-center justify-center mb-3 shadow-glass">
            <Wallet2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-display font-700 text-2xl text-violet-950">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-violet-950/50 text-sm mt-1 text-center">
            {mode === "signup" ? "Start tracking your expenses in seconds" : "Log in to your FinLedge dashboard"}
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="text-sm font-medium text-violet-950/70 mb-1 block">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
                placeholder="Fajar Rizwan"
              />
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-violet-950/70 mb-1 block">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-violet-950/70 mb-1 block">Password</label>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-violet-200 rounded-xl px-4 py-2.5 text-sm focus:border-finledge-purple outline-none"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-hero-gradient text-white font-semibold text-sm py-3 rounded-xl shadow-glass hover:brightness-110 transition-all disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "signup" ? "Create Account" : "Log In"}
          </button>
        </form>

        <p className="text-center text-sm text-violet-950/50 mt-6">
          {mode === "signup" ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            onClick={() => setMode(mode === "signup" ? "login" : "signup")}
            className="text-finledge-purple font-semibold hover:underline"
          >
            {mode === "signup" ? "Log In" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
