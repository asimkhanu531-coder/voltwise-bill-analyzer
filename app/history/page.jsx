"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  ErrorBanner,
  LoadingState,
  EmptyState,
} from "@/components/StatusBanner";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

const RISK_BADGE = {
  low: "bg-emerald-100 text-emerald-800",
  medium: "bg-amber-100 text-amber-800",
  high: "bg-orange-100 text-orange-800",
  critical: "bg-rose-100 text-rose-800",
};

export default function HistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [bills, setBills] = useState([]);
  const [meters, setMeters] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [meterFilter, setMeterFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "8",
        });
        if (search.trim()) params.set("search", search.trim());
        if (meterFilter) params.set("meterId", meterFilter);
        if (riskFilter) params.set("riskLevel", riskFilter);

        const res = await fetch(`/api/bills?${params.toString()}`);
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load history");
        setBills(data.bills || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [search, meterFilter, riskFilter, router]
  );

  useEffect(() => {
    async function init() {
      const meRes = await fetch("/api/auth/me");
      if (meRes.status === 401) {
        router.push("/login");
        return;
      }
      const meData = await meRes.json();
      setUser(meData.user);

      const mRes = await fetch("/api/meters");
      const mData = await mRes.json();
      setMeters(mData.meters || []);
    }
    init();
  }, [router]);

  useEffect(() => {
    fetchHistory(1);
  }, [fetchHistory]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={user?.name} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Bill History</h1>
            <p className="text-sm text-slate-500">
              Search, filter, and review your past electricity analyses.
            </p>
          </div>
          <Link
            href="/analyze"
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            + Analyze Bill
          </Link>
        </div>

        {/* Filters */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search month or slab..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            value={meterFilter}
            onChange={(e) => setMeterFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All meters</option>
            {meters.map((m) => (
              <option key={m._id} value={m._id}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All risk levels</option>
            <option value="low">Low / Protected</option>
            <option value="medium">Medium</option>
            <option value="high">High Risk</option>
            <option value="critical">Critical Alert</option>
          </select>
        </div>

        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>

        <div className="mt-4">
          {loading ? (
            <LoadingState label="Loading bill history..." />
          ) : bills.length === 0 ? (
            <EmptyState
              title="No matching bills found"
              description="Try clearing your filters or analyze a new electricity bill."
            />
          ) : (
            <div className="space-y-3">
              {bills.map((bill) => (
                <Link
                  key={bill._id}
                  href={`/bills/${bill._id}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {bill.billingMonth}
                      </span>
                      <span className="text-xs text-slate-500">
                        · {bill.meterId?.label || "Meter"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {bill.slabInfo?.slabLabel} ·{" "}
                      {new Date(bill.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">
                        {bill.unitsConsumed} kWh
                      </p>
                      <p className="text-xs text-slate-500">
                        Rs {(bill.totalAmount || 0).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        RISK_BADGE[bill.slabInfo?.riskLevel] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {bill.slabInfo?.riskLevel || "medium"}
                    </span>
                  </div>
                </Link>
              ))}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-3 text-sm text-slate-600">
                  <span>
                    Page {pagination.page} of {pagination.totalPages} (
                    {pagination.total} bills)
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => fetchHistory(pagination.page - 1)}
                      disabled={pagination.page <= 1}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </button>
                    <button
                      onClick={() => fetchHistory(pagination.page + 1)}
                      disabled={pagination.page >= pagination.totalPages}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
