"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { ErrorBanner } from "@/components/StatusBanner";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push(data.user?.role === "admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-md px-5 py-14">
        <div className="rounded-[2rem] border border-[#e6e5e2] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
            <span>Account Access</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.01em] text-[#111111]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[#8d8d8d]">
            Log in to view your electricity bills and tariff slab alerts.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <ErrorBanner message={error} />

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium uppercase tracking-[0.025em] text-[#111111]/55"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-4 py-3 text-sm outline-none transition focus:border-[#111111]/35 focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium uppercase tracking-[0.025em] text-[#111111]/55"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-4 py-3 text-sm outline-none transition focus:border-[#111111]/35 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#0a0a0a] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#111111]/85 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Log in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#8d8d8d]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-[#b15f2c] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
