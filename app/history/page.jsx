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
  low: "bg-[#f1f0ee] text-[#111111]",
  medium: "bg-[#fdf4ee] text-[#97501f]",
  high: "bg-[#fae5d3] text-[#97501f]",
  critical: "bg-[#0a0a0a] text-[#cf8047]",
};

export default function HistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [bills, setBills] = useState([]);
  const [meters, setMeters] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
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
    <div className="min-h-screen bg-white">
      <Navbar userName={user?.name} userRole={user?.role} />

      <main className="shell px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
              <span>Archive</span>
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
              Bill History
            </h1>
            <p className="mt-0.5 text-sm text-[#8d8d8d]">
              Search, filter, and review your past electricity analyses.
            </p>
          </div>
          <Link
            href="/analyze"
            className="rounded-full bg-[#0a0a0a] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#111111]/85"
          >
            + Analyze Bill
          </Link>
        </div>

        {/* Filters */}
        <div className="mt-6 grid gap-3 rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8d8d8d]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search month or slab..."
              className="w-full rounded-[0.875rem] border border-[#e6e5e2] bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#111111]/35"
            />
          </div>

          <select
            value={meterFilter}
            onChange={(e) => setMeterFilter(e.target.value)}
            className="rounded-[0.875rem] border border-[#e6e5e2] bg-white px-3.5 py-2.5 text-sm outline-none"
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
            className="rounded-[0.875rem] border border-[#e6e5e2] bg-white px-3.5 py-2.5 text-sm outline-none"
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
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] border border-[#e6e5e2] bg-white p-4 transition hover:border-[#b15f2c]/60 hover:bg-[#f1f0ee]/40"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111111]">
                        {bill.billingMonth}
                      </span>
                      <span className="text-xs text-[#8d8d8d]">
                        &middot; {bill.meterId?.label || "Meter"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#8d8d8d]">
                      {bill.slabInfo?.slabLabel} &middot;{" "}
                      {new Date(bill.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#111111]">
                        {bill.unitsConsumed} kWh
                      </p>
                      <p className="text-xs text-[#8d8d8d]">
                        Rs {(bill.totalAmount || 0).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        RISK_BADGE[bill.slabInfo?.riskLevel] ||
                        "bg-[#f1f0ee] text-[#111111]"
                      }`}
                    >
                      {bill.slabInfo?.riskLevel || "medium"}
                    </span>
                  </div>
                </Link>
              ))}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-3 text-sm text-[#8d8d8d]">
                  <span>
                    Page {pagination.page} of {pagination.totalPages} (
                    {pagination.total} bills)
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => fetchHistory(pagination.page - 1)}
                      disabled={pagination.page <= 1}
                      className="inline-flex items-center gap-1 rounded-full border border-[#e6e5e2] bg-white px-4 py-1.5 text-[#111111] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </button>
                    <button
                      onClick={() => fetchHistory(pagination.page + 1)}
                      disabled={pagination.page >= pagination.totalPages}
                      className="inline-flex items-center gap-1 rounded-full border border-[#e6e5e2] bg-white px-4 py-1.5 text-[#111111] disabled:opacity-40"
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
