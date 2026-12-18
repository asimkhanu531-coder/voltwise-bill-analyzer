"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  ErrorBanner,
  SuccessBanner,
  LoadingState,
} from "@/components/StatusBanner";
import { Shield, Users, FileText, Gauge, Trash2, Sparkles } from "lucide-react";

const RISK_BADGE = {
  low: "bg-[#f1f0ee] text-[#111111]",
  medium: "bg-[#fdf4ee] text-[#97501f]",
  high: "bg-[#fae5d3] text-[#97501f]",
  critical: "bg-[#0a0a0a] text-[#cf8047]",
};

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const meRes = await fetch("/api/auth/me");
      if (meRes.status === 401) {
        router.push("/login");
        return;
      }
      const meData = await meRes.json();
      setUser(meData.user);

      if (meData.user?.role !== "admin") {
        setAccessDenied(true);
        setLoading(false);
        return;
      }

      const ovRes = await fetch("/api/admin/overview");
      const ovData = await ovRes.json();
      if (!ovRes.ok) {
        throw new Error(ovData.error || "Failed to load admin metrics.");
      }
      setOverview(ovData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleRoleToggle(targetUser) {
    const nextRole = targetUser.role === "admin" ? "user" : "admin";
    setBusyId(targetUser.id);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/users/${targetUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update role");
      setSuccess(`Updated ${targetUser.email} role to ${nextRole}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function handleDeleteUser(targetUser) {
    if (
      !confirm(
        `Delete ${targetUser.email} and all of their meters and bills?`
      )
    ) {
      return;
    }
    setBusyId(targetUser.id);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/users/${targetUser.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete user");
      setSuccess(`Deleted user ${targetUser.email}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  const summary = overview?.summary;
  const maxDisco = Math.max(
    1,
    ...(overview?.discoBreakdown || []).map((d) => d.count)
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar userName={user?.name} userRole={user?.role} />

      <main className="shell px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b15f2c]" />
              <span>Platform Governance</span>
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
              Admin Control Center
            </h1>
            <p className="mt-0.5 text-sm text-[#8d8d8d]">
              Monitor registered users, DISCO usage, AI accuracy feedback, and
              bill analyses across VoltWise.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-full border border-[#e6e5e2] bg-white px-5 py-2.5 text-sm font-medium text-[#111111] transition hover:bg-[#f1f0ee]"
          >
            My Household Dashboard
          </Link>
        </div>

        <div className="mt-5 space-y-3">
          <ErrorBanner message={error} />
          <SuccessBanner message={success} />
        </div>

        {loading ? (
          <div className="mt-6">
            <LoadingState label="Loading admin overview..." />
          </div>
        ) : accessDenied ? (
          <div className="mt-6 rounded-[2rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-8 text-center">
            <Shield className="mx-auto mb-3 h-8 w-8 text-[#b15f2c]" />
            <h2 className="text-xl font-semibold text-[#111111]">
              Admin Access Required
            </h2>
            <p className="mt-1 text-sm text-[#8d8d8d]">
              Your account ({user?.email}) has standard user permissions. Sign in
              with an admin account to view this page.
            </p>
            <Link
              href="/dashboard"
              className="mt-5 inline-flex rounded-full bg-[#0a0a0a] px-6 py-2.5 text-sm font-medium text-white"
            >
              Return to Dashboard
            </Link>
          </div>
        ) : overview ? (
          <div className="mt-6 space-y-8">
            {/* KPI Row */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-5">
                <div className="flex items-center justify-between text-[#8d8d8d]">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    Total Users
                  </span>
                  <Users className="h-4 w-4 text-[#b15f2c]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
                  {summary.totalUsers}
                </p>
                <p className="mt-1 text-xs text-[#8d8d8d]">
                  {summary.adminUsers} admin &middot;{" "}
                  {summary.totalUsers - summary.adminUsers} standard
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-5">
                <div className="flex items-center justify-between text-[#8d8d8d]">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    Bills Analyzed
                  </span>
                  <FileText className="h-4 w-4 text-[#111111]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
                  {summary.totalBills}
                </p>
                <p className="mt-1 text-xs text-[#8d8d8d]">
                  {summary.billsToday} analyzed today &middot;{" "}
                  {summary.totalUnitsAnalyzed.toLocaleString()} kWh total
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-[#0a0a0a] p-5 text-white">
                <div className="flex items-center justify-between text-white/55">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    AI Accuracy Rate
                  </span>
                  <Sparkles className="h-4 w-4 text-[#cf8047]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#cf8047]">
                  {summary.accuracyRate !== null
                    ? `${summary.accuracyRate}%`
                    : "N/A"}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  From {summary.feedbackCount} user feedback ratings
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-5">
                <div className="flex items-center justify-between text-[#8d8d8d]">
                  <span className="text-xs font-medium uppercase tracking-[0.04em]">
                    Registered Meters
                  </span>
                  <Gauge className="h-4 w-4 text-[#111111]" />
                </div>
                <p className="mt-2.5 text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
                  {summary.totalMeters}
                </p>
                <p className="mt-1 text-xs text-[#8d8d8d]">
                  Across {overview.discoBreakdown.length} active DISCOs
                </p>
              </div>
            </div>

            {/* DISCO Breakdown + User Management */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-white p-6">
                <h2 className="text-base font-semibold text-[#111111]">
                  Meters by DISCO Region
                </h2>
                <p className="mt-0.5 text-xs text-[#8d8d8d]">
                  Distribution across Pakistani tariff providers
                </p>
                <div className="mt-5 space-y-3">
                  {overview.discoBreakdown.map((d) => (
                    <div key={d.provider}>
                      <div className="flex justify-between text-xs font-medium text-[#111111]">
                        <span>{d.provider}</span>
                        <span className="text-[#8d8d8d]">{d.count}</span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#f1f0ee]">
                        <div
                          className="h-full rounded-full bg-[#b15f2c]"
                          style={{
                            width: `${Math.round((d.count / maxDisco) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-white p-6 lg:col-span-2">
                <h2 className="text-base font-semibold text-[#111111]">
                  Registered Accounts ({overview.users.length})
                </h2>
                <p className="mt-0.5 text-xs text-[#8d8d8d]">
                  Manage user roles and clean up test accounts
                </p>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e6e5e2] text-xs uppercase tracking-[0.04em] text-[#8d8d8d]">
                        <th className="py-2.5 pr-4 font-medium">User</th>
                        <th className="py-2.5 pr-4 font-medium">Role</th>
                        <th className="py-2.5 pr-4 font-medium">Bills</th>
                        <th className="py-2.5 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e6e5e2]">
                      {overview.users.map((u) => {
                        const isSelf = u.id === user?.id;
                        return (
                          <tr key={u.id}>
                            <td className="py-3 pr-4">
                              <div className="font-medium text-[#111111]">
                                {u.name}
                              </div>
                              <div className="text-xs text-[#8d8d8d]">
                                {u.email}
                              </div>
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                  u.role === "admin"
                                    ? "bg-[#0a0a0a] text-[#cf8047]"
                                    : "bg-[#f1f0ee] text-[#111111]"
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3 pr-4 text-xs font-medium text-[#111111]">
                              {u.billCount}
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isSelf || busyId === u.id}
                                  onClick={() => handleRoleToggle(u)}
                                  className="rounded-full border border-[#e6e5e2] px-3 py-1 text-xs font-medium text-[#111111] transition hover:bg-[#f1f0ee] disabled:opacity-40"
                                >
                                  {u.role === "admin"
                                    ? "Set User"
                                    : "Make Admin"}
                                </button>
                                <button
                                  type="button"
                                  disabled={isSelf || busyId === u.id}
                                  onClick={() => handleDeleteUser(u)}
                                  aria-label={`Delete ${u.email}`}
                                  className="rounded-full p-1.5 text-[#8d8d8d] transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Recent Platform Analyses */}
            <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-white p-6">
              <h2 className="text-base font-semibold text-[#111111]">
                Recent Platform Bill Analyses
              </h2>
              <p className="mt-0.5 text-xs text-[#8d8d8d]">
                Latest submissions across all users
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e6e5e2] text-xs uppercase tracking-[0.04em] text-[#8d8d8d]">
                      <th className="py-2.5 pr-4 font-medium">User</th>
                      <th className="py-2.5 pr-4 font-medium">Month</th>
                      <th className="py-2.5 pr-4 font-medium">DISCO / Mode</th>
                      <th className="py-2.5 pr-4 font-medium">Units / Bill</th>
                      <th className="py-2.5 pr-4 font-medium">Slab Risk</th>
                      <th className="py-2.5 font-medium">Accuracy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6e5e2]">
                    {overview.recentBills.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-[#111111]">
                            {b.userName}
                          </div>
                          <div className="text-xs text-[#8d8d8d]">
                            {b.userEmail}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-xs font-medium text-[#111111]">
                          {b.billingMonth}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#8d8d8d]">
                          {b.provider} &middot; {b.inputMode}
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          <span className="font-semibold text-[#111111]">
                            {b.unitsConsumed} kWh
                          </span>
                          <span className="text-[#8d8d8d]">
                            {" "}
                            / Rs {(b.totalAmount || 0).toLocaleString()}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              RISK_BADGE[b.riskLevel] ||
                              "bg-[#f1f0ee] text-[#111111]"
                            }`}
                          >
                            {b.riskLevel}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-[#8d8d8d]">
                          {b.wasAccurate === true
                            ? "Accurate"
                            : b.wasAccurate === false
                            ? "Flagged"
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
