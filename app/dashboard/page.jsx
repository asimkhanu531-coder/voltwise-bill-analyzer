"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import BillTrendChart from "@/components/BillTrendChart";
import SlabGauge from "@/components/SlabGauge";
import {
  ErrorBanner,
  LoadingState,
  EmptyState,
} from "@/components/StatusBanner";
import { PlusCircle, Zap, Wallet, TrendingDown, Gauge } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.status === 401) {
          router.push("/login");
          return;
        }
        const meData = await meRes.json();
        setUser(meData.user);

        const statsRes = await fetch("/api/stats");
        if (!statsRes.ok) {
          throw new Error("Could not load dashboard metrics.");
        }
        const statsData = await statsRes.json();
        setStats(statsData);
      } catch (err) {
        setError(err.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  const summary = stats?.summary;
  const latest = summary?.latestBill;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={user?.name} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Energy Dashboard
            </h1>
            <p className="text-sm text-slate-500">
              Track monthly kWh consumption, tariff slab risk, and AI savings.
            </p>
          </div>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <PlusCircle className="h-4 w-4" />
            Analyze New Bill
          </Link>
        </div>

        <div className="mt-6">
          <ErrorBanner message={error} />
        </div>

        {loading ? (
          <div className="mt-6">
            <LoadingState label="Loading your energy insights..." />
          </div>
        ) : !summary || summary.totalBills === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No bills analyzed yet"
              description="Upload your first electricity bill photo or paste bill units to see your tariff slab risk and personalized appliance plan."
              action={
                <Link
                  href="/analyze"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Analyze Your First Bill
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-medium uppercase">
                    Latest Units
                  </span>
                  <Zap className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {latest?.unitsConsumed ?? 0} kWh
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Target: {summary.monthlyUnitTarget} kWh/mo
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-medium uppercase">
                    Avg Monthly Bill
                  </span>
                  <Wallet className="h-4 w-4 text-slate-700" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  Rs {summary.avgAmount.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Avg {summary.avgUnits} kWh across {summary.totalBills} bills
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-medium uppercase">
                    Latest AI Savings Plan
                  </span>
                  <TrendingDown className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-emerald-700">
                  Rs{" "}
                  {(
                    latest?.aiAdvice?.estimatedMonthlySavings || 0
                  ).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Estimated monthly reduction
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-medium uppercase">
                    Active Meters
                  </span>
                  <Gauge className="h-4 w-4 text-blue-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {summary.metersCount}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {summary.accuracyRate !== null
                    ? `AI Accuracy Feedback: ${summary.accuracyRate}%`
                    : "Rate bills to track accuracy"}
                </p>
              </div>
            </div>

            {/* Latest Slab Gauge */}
            {latest && (
              <SlabGauge
                unitsConsumed={latest.unitsConsumed}
                slabInfo={latest.slabInfo}
              />
            )}

            {/* Chart + Latest Advice */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Monthly Consumption &amp; Bill Trend
                </h2>
                <p className="mb-4 text-xs text-slate-500">
                  Units (kWh) vs Total Payable (PKR) across your recent bills
                </p>
                <BillTrendChart data={stats.chartData} />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    Latest Action Plan
                  </h2>
                  {latest && (
                    <Link
                      href={`/bills/${latest._id}`}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Full details →
                    </Link>
                  )}
                </div>

                {latest?.aiAdvice ? (
                  <div className="mt-3 space-y-3 text-sm">
                    <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                      {latest.aiAdvice.slabWarning}
                    </p>
                    <ul className="space-y-2">
                      {latest.aiAdvice.appliancePlan
                        .slice(0, 3)
                        .map((item, i) => (
                          <li
                            key={i}
                            className="rounded-xl border border-slate-100 bg-slate-50 p-2.5"
                          >
                            <div className="flex items-center justify-between font-medium text-slate-900">
                              <span>{item.appliance}</span>
                              <span className="text-xs text-emerald-700">
                                -{item.estimatedUnitsSaved} kWh
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {item.action}
                            </p>
                          </li>
                        ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
