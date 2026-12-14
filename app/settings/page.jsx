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
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={user?.name} />

      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Profile &amp; Preferences
        </h1>
        <p className="mt-1 text-sm text-slate-500">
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
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">
                  Daily AI Analysis Quota
                </span>
                <span className="font-bold text-emerald-700">
                  {quota.usedToday} / {quota.dailyLimit} used today
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600"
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
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Email (read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Preferred AI Summary Language
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="en">English</option>
                    <option value="ur">Urdu + English (اردو خلاصہ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Monthly Unit Target (kWh)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="10000"
                    value={monthlyUnitTarget}
                    onChange={(e) => setMonthlyUnitTarget(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Default Appliances (comma-separated)
                </label>
                <input
                  type="text"
                  value={appliancesText}
                  onChange={(e) => setAppliancesText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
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
