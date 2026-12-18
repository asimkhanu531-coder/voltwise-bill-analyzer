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
    <div className="min-h-screen bg-white">
      <Navbar userName={user?.name} userRole={user?.role} />

      <main className="shell px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
              <span>Overview</span>
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
              Energy Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-[#8d8d8d]">
              Track monthly kWh consumption, tariff slab risk, and AI savings.
            </p>
          </div>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#111111]/85"
          >
            <PlusCircle className="h-4 w-4 text-[#cf8047]" />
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
              description="Upload your first electricity bill photo, paste text, or enter mid-month meter readings to see your tariff slab risk."
              action={
                <Link
                  href="/analyze"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#111111]/85"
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
              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-5">
                <div className="flex items-center justify-between text-[#8d8d8d]">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    Latest Units
                  </span>
                  <Zap className="h-4 w-4 text-[#b15f2c]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
                  {latest?.unitsConsumed ?? 0} kWh
                </p>
                <p className="mt-1 text-xs text-[#8d8d8d]">
                  Target: {summary.monthlyUnitTarget} kWh/mo
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-5">
                <div className="flex items-center justify-between text-[#8d8d8d]">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    Avg Monthly Bill
                  </span>
                  <Wallet className="h-4 w-4 text-[#111111]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
                  Rs {summary.avgAmount.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#8d8d8d]">
                  Avg {summary.avgUnits} kWh across {summary.totalBills} bills
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-[#0a0a0a] p-5 text-white">
                <div className="flex items-center justify-between text-white/55">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    Latest AI Savings Plan
                  </span>
                  <TrendingDown className="h-4 w-4 text-[#cf8047]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#cf8047]">
                  Rs{" "}
                  {(
                    latest?.aiAdvice?.estimatedMonthlySavings || 0
                  ).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  Estimated monthly reduction
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-5">
                <div className="flex items-center justify-between text-[#8d8d8d]">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    Active Meters
                  </span>
                  <Gauge className="h-4 w-4 text-[#111111]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
                  {summary.metersCount}
                </p>
                <p className="mt-1 text-xs text-[#8d8d8d]">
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
              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-white p-6 lg:col-span-2">
                <h2 className="text-base font-semibold text-[#111111]">
                  Monthly Consumption &amp; Bill Trend
                </h2>
                <p className="mb-4 text-xs text-[#8d8d8d]">
                  Units (kWh) vs Total Payable (PKR) across your recent bills
                </p>
                <BillTrendChart data={stats.chartData} />
              </div>

              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#111111]">
                    Latest Action Plan
                  </h2>
                  {latest && (
                    <Link
                      href={`/bills/${latest._id}`}
                      className="text-xs font-semibold text-[#b15f2c] hover:underline"
                    >
                      Full details →
                    </Link>
                  )}
                </div>

                {latest?.aiAdvice ? (
                  <div className="mt-4 space-y-3 text-sm">
                    <p className="rounded-[1rem] border border-[#fae5d3] bg-[#fdf4ee] p-3.5 text-xs leading-relaxed text-[#97501f]">
                      {latest.aiAdvice.slabWarning}
                    </p>
                    <ul className="space-y-2">
                      {latest.aiAdvice.appliancePlan
                        .slice(0, 3)
                        .map((item, i) => (
                          <li
                            key={i}
                            className="rounded-[1rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-3"
                          >
                            <div className="flex items-center justify-between font-medium text-[#111111]">
                              <span>{item.appliance}</span>
                              <span className="text-xs font-semibold text-[#b15f2c]">
                                -{item.estimatedUnitsSaved} kWh
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#111111]/65">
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
