"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SlabGauge from "@/components/SlabGauge";
import {
  ErrorBanner,
  SuccessBanner,
  LoadingState,
} from "@/components/StatusBanner";
import {
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  Trash2,
  Pencil,
  AlertTriangle,
} from "lucide-react";

export default function BillDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Edit state
  const [editing, setEditing] = useState(false);
  const [editMonth, setEditMonth] = useState("");
  const [editUnits, setEditUnits] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Feedback state
  const [feedbackComment, setFeedbackComment] = useState("");
  const [savingFeedback, setSavingFeedback] = useState(false);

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

        const res = await fetch(`/api/bills/${id}`);
        if (!res.ok) {
          throw new Error("Bill not found or access denied.");
        }
        const data = await res.json();
        setBill(data.bill);
        setEditMonth(data.bill.billingMonth);
        setEditUnits(String(data.bill.unitsConsumed));
        setEditAmount(String(data.bill.totalAmount));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    setSavingEdit(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/bills/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billingMonth: editMonth,
          unitsConsumed: Number(editUnits),
          totalAmount: Number(editAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setBill(data.bill);
      setEditing(false);
      setSuccess("Bill updated and slab recalculated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this bill record permanently?")) return;
    const res = await fetch(`/api/bills/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/history");
    } else {
      setError("Failed to delete bill.");
    }
  }

  async function handleFeedback(wasAccurate) {
    setSavingFeedback(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/bills/${id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wasAccurate, comment: feedbackComment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save feedback");
      setBill((prev) => ({ ...prev, feedback: data.feedback }));
      setSuccess("Thank you! Your accuracy feedback was recorded.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingFeedback(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userName={user?.name} />

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/history"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to History
          </Link>

          {bill && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setEditing((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Pencil className="h-3.5 w-3.5" />
                {editing ? "Cancel" : "Edit Values"}
              </button>
              <button
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <ErrorBanner message={error} />
          <SuccessBanner message={success} />
        </div>

        {loading ? (
          <div className="mt-6">
            <LoadingState label="Loading bill analysis..." />
          </div>
        ) : bill ? (
          <div className="mt-4 space-y-6">
            {/* Low confidence notice */}
            {bill.extractionConfidence < 0.6 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">
                    Low OCR Confidence ({Math.round(bill.extractionConfidence * 100)}%)
                  </p>
                  <p className="mt-0.5 text-xs">
                    {bill.extractionNotes ||
                      "The photo was slightly unclear. Please verify the units and amount using Edit Values."}
                  </p>
                </div>
              </div>
            )}

            {/* Header Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {bill.meterId?.label || "Meter"} · {bill.tariffCategory}
                  </p>
                  <h1 className="mt-1 text-2xl font-bold text-slate-900">
                    {bill.billingMonth}
                  </h1>
                  {bill.dueDate && (
                    <p className="mt-1 text-xs text-slate-500">
                      Due Date: {bill.dueDate}
                    </p>
                  )}
                </div>

                <div className="flex gap-6 text-right">
                  <div>
                    <p className="text-xs text-slate-500">Units</p>
                    <p className="text-xl font-bold text-slate-900">
                      {bill.unitsConsumed} kWh
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Total Bill</p>
                    <p className="text-xl font-bold text-emerald-700">
                      Rs {(bill.totalAmount || 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {editing && (
                <form
                  onSubmit={handleSaveEdit}
                  className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4"
                >
                  <input
                    type="text"
                    value={editMonth}
                    onChange={(e) => setEditMonth(e.target.value)}
                    placeholder="Month"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={editUnits}
                    onChange={(e) => setEditUnits(e.target.value)}
                    placeholder="Units"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    placeholder="Amount"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    {savingEdit ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              )}
            </div>

            {/* Slab Gauge */}
            <SlabGauge
              unitsConsumed={bill.unitsConsumed}
              slabInfo={bill.slabInfo}
            />

            {/* Mid-Month Meter Projection Card */}
            {bill.midMonthReading?.projectedMonthlyUnits !== null &&
              bill.midMonthReading?.projectedMonthlyUnits !== undefined && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-emerald-950">
                      Mid-Month Meter Projection
                    </h2>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      Day {bill.midMonthReading.daysElapsed} of 30
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-500">Meter Reading</p>
                      <p className="mt-0.5 font-bold text-slate-900">
                        {bill.midMonthReading.previousReading} →{" "}
                        {bill.midMonthReading.currentReading}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-500">Units Used So Far</p>
                      <p className="mt-0.5 font-bold text-slate-900">
                        {bill.midMonthReading.unitsUsedSoFar} kWh
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-500">Daily Burn Rate</p>
                      <p className="mt-0.5 font-bold text-slate-900">
                        {bill.midMonthReading.dailyAverage} kWh/day
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-500">Projected 30-Day Units</p>
                      <p className="mt-0.5 font-bold text-emerald-700">
                        {bill.midMonthReading.projectedMonthlyUnits} kWh
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* AI Advice */}
            {bill.aiAdvice && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    Personalized Appliance Action Plan
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    Est. Savings: Rs{" "}
                    {(
                      bill.aiAdvice.estimatedMonthlySavings || 0
                    ).toLocaleString()}
                    /mo
                  </span>
                </div>

                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
                  <p className="font-semibold">Slab &amp; Usage Insight</p>
                  <p className="mt-1">{bill.aiAdvice.slabWarning}</p>
                </div>

                {bill.aiAdvice.unusualSpikeReasons?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Likely Drivers
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                      {bill.aiAdvice.unusualSpikeReasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Recommended Actions
                  </h3>
                  <div className="mt-2 space-y-2.5">
                    {bill.aiAdvice.appliancePlan.map((step, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                      >
                        <div className="max-w-xl">
                          <p className="text-sm font-semibold text-slate-900">
                            {step.appliance}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {step.action}
                          </p>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-bold text-emerald-700">
                            -{step.estimatedUnitsSaved} kWh
                          </p>
                          <p className="text-slate-500">
                            ~Rs {step.estimatedCostSaved.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {bill.aiAdvice.urduSummary && (
                  <div
                    dir="auto"
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Summary
                    </p>
                    <p className="mt-1 leading-relaxed">
                      {bill.aiAdvice.urduSummary}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Accuracy Feedback */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Was this bill extraction &amp; advice accurate?
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Your feedback helps measure real-world AI accuracy.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={savingFeedback}
                  onClick={() => handleFeedback(true)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium ${
                    bill.feedback?.wasAccurate === true
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Yes, accurate
                </button>
                <button
                  type="button"
                  disabled={savingFeedback}
                  onClick={() => handleFeedback(false)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium ${
                    bill.feedback?.wasAccurate === false
                      ? "border-rose-500 bg-rose-50 text-rose-800"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <ThumbsDown className="h-4 w-4" />
                  Needs correction
                </button>
                <input
                  type="text"
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Optional note (e.g. units were off by 5)"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">
              Disclaimer: Tariff slab calculations and estimated appliance
              savings are indicative only. Always verify payable amounts and
              due dates against your official utility bill.
            </p>
          </div>
        ) : null}
      </main>
    </div>
  );
}
