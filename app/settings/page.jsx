"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  ErrorBanner,
  SuccessBanner,
  LoadingState,
} from "@/components/StatusBanner";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [quota, setQuota] = useState({ usedToday: 0, dailyLimit: 20 });
  const [name, setName] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [monthlyUnitTarget, setMonthlyUnitTarget] = useState("200");
  const [appliancesText, setAppliancesText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);
        setQuota(data.quota || { usedToday: 0, dailyLimit: 20 });
        setName(data.user.name || "");
        setPreferredLanguage(data.user.preferredLanguage || "en");
        setMonthlyUnitTarget(String(data.user.monthlyUnitTarget || 200));
        setAppliancesText((data.user.appliances || []).join(", "));
      } catch {
        setError("Failed to load profile settings.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const appliances = appliancesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          preferredLanguage,
          monthlyUnitTarget: Number(monthlyUnitTarget),
          appliances,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setUser(data.user);
      setSuccess("Preferences saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar userName={user?.name} userRole={user?.role} />

      <main className="mx-auto max-w-2xl px-5 py-10 sm:px-8">
        <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
          <span>Preferences</span>
        </div>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-[#8d8d8d]">
          Customize your AI advice language, monthly unit budget, and default
          appliances.
        </p>

        <div className="mt-4 space-y-3">
          <ErrorBanner message={error} />
          <SuccessBanner message={success} />
        </div>

        {loading ? (
          <div className="mt-6">
            <LoadingState label="Loading settings..." />
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Daily AI Quota */}
            <div className="rounded-[1.5rem] bg-[#0a0a0a] p-5 text-white">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-white/80">
                  Daily AI Analysis Quota
                </span>
                <span className="font-semibold text-[#cf8047]">
                  {quota.usedToday} / {quota.dailyLimit} used today
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#cf8047]"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((quota.usedToday / quota.dailyLimit) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>

            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-[2rem] border border-[#e6e5e2] bg-white p-6 shadow-sm sm:p-7"
            >
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3.5 py-2.5 text-sm outline-none focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                  Email (read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee] px-3.5 py-2.5 text-sm text-[#8d8d8d]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                    Preferred AI Summary Language
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3.5 py-2.5 text-sm outline-none focus:bg-white"
                  >
                    <option value="en">English</option>
                    <option value="ur">Urdu + English (اردو خلاصہ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                    Monthly Unit Target (kWh)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="10000"
                    value={monthlyUnitTarget}
                    onChange={(e) => setMonthlyUnitTarget(e.target.value)}
                    className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3.5 py-2.5 text-sm outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.025em] text-[#8d8d8d]">
                  Default Appliances (comma-separated)
                </label>
                <input
                  type="text"
                  value={appliancesText}
                  onChange={(e) => setAppliancesText(e.target.value)}
                  className="mt-1.5 w-full rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3.5 py-2.5 text-sm outline-none focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-full bg-[#0a0a0a] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#111111]/85 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Preferences"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
