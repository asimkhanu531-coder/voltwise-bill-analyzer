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
    <div className="min-h-screen bg-white">
      <Navbar userName={user?.name} userRole={user?.role} />

      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/history"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8d8d8d] transition hover:text-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to History
          </Link>

          {bill && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setEditing((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e5e2] bg-white px-4 py-1.5 text-xs font-semibold text-[#111111] transition hover:bg-[#f1f0ee]"
              >
                <Pencil className="h-3.5 w-3.5" />
                {editing ? "Cancel" : "Edit Values"}
              </button>
              <button
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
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
              <div className="flex items-start gap-2.5 rounded-[1.25rem] border border-[#fae5d3] bg-[#fdf4ee] p-4 text-sm text-[#97501f]">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b15f2c]" />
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
            <div className="rounded-[2rem] border border-[#e6e5e2] bg-white p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.05em] text-[#8d8d8d]">
                    {bill.meterId?.label || "Meter"} &middot; {bill.tariffCategory}
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold tracking-[-0.01em] text-[#111111] sm:text-3xl">
                    {bill.billingMonth}
                  </h1>
                  {bill.dueDate && (
                    <p className="mt-1 text-xs text-[#8d8d8d]">
                      Due Date: {bill.dueDate}
                    </p>
                  )}
                </div>

                <div className="flex gap-6 text-right">
                  <div>
                    <p className="text-xs text-[#8d8d8d]">Units</p>
                    <p className="text-xl font-bold text-[#111111]">
                      {bill.unitsConsumed} kWh
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#8d8d8d]">Total Bill</p>
                    <p className="text-xl font-bold text-[#b15f2c]">
                      Rs {(bill.totalAmount || 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {editing && (
                <form
                  onSubmit={handleSaveEdit}
                  className="mt-5 grid gap-3 border-t border-[#e6e5e2] pt-4 sm:grid-cols-4"
                >
                  <input
                    type="text"
                    value={editMonth}
                    onChange={(e) => setEditMonth(e.target.value)}
                    placeholder="Month"
                    className="rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={editUnits}
                    onChange={(e) => setEditUnits(e.target.value)}
                    placeholder="Units"
                    className="rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    placeholder="Amount"
                    className="rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="rounded-full bg-[#0a0a0a] px-4 py-2 text-sm font-medium text-white hover:bg-[#111111]/85"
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
                <div className="rounded-[1.5rem] bg-[#0a0a0a] p-6 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-white">
                      Mid-Month Meter Projection
                    </h2>
                    <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-medium text-[#cf8047]">
                      Day {bill.midMonthReading.daysElapsed} of 30
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    <div className="rounded-[1rem] bg-white/10 p-3">
                      <p className="text-white/55">Meter Reading</p>
                      <p className="mt-1 font-semibold text-white">
                        {bill.midMonthReading.previousReading} &rarr;{" "}
                        {bill.midMonthReading.currentReading}
                      </p>
                    </div>
                    <div className="rounded-[1rem] bg-white/10 p-3">
                      <p className="text-white/55">Units Used So Far</p>
                      <p className="mt-1 font-semibold text-white">
                        {bill.midMonthReading.unitsUsedSoFar} kWh
                      </p>
                    </div>
                    <div className="rounded-[1rem] bg-white/10 p-3">
                      <p className="text-white/55">Daily Burn Rate</p>
                      <p className="mt-1 font-semibold text-white">
                        {bill.midMonthReading.dailyAverage} kWh/day
                      </p>
                    </div>
                    <div className="rounded-[1rem] bg-white/10 p-3">
                      <p className="text-white/55">Projected 30-Day Units</p>
                      <p className="mt-1 font-semibold text-[#cf8047]">
                        {bill.midMonthReading.projectedMonthlyUnits} kWh
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* AI Advice */}
            {bill.aiAdvice && (
              <div className="space-y-5 rounded-[2rem] border border-[#e6e5e2] bg-white p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-[#111111]">
                    Personalized Appliance Action Plan
                  </h2>
                  <span className="rounded-full bg-[#0a0a0a] px-3.5 py-1 text-xs font-medium text-[#cf8047]">
                    Est. Savings: Rs{" "}
                    {(
                      bill.aiAdvice.estimatedMonthlySavings || 0
                    ).toLocaleString()}
                    /mo
                  </span>
                </div>

                <div className="rounded-[1rem] border border-[#fae5d3] bg-[#fdf4ee] p-4 text-sm text-[#97501f]">
                  <p className="font-semibold">Slab &amp; Usage Insight</p>
                  <p className="mt-1">{bill.aiAdvice.slabWarning}</p>
                </div>

                {bill.aiAdvice.unusualSpikeReasons?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-[#8d8d8d]">
                      Likely Drivers
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#111111]/80">
                      {bill.aiAdvice.unusualSpikeReasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-[#8d8d8d]">
                    Recommended Actions
                  </h3>
                  <div className="mt-2.5 space-y-2.5">
                    {bill.aiAdvice.appliancePlan.map((step, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-[1rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-4"
                      >
                        <div className="max-w-xl">
                          <p className="text-sm font-semibold text-[#111111]">
                            {step.appliance}
                          </p>
                          <p className="mt-0.5 text-xs text-[#111111]/65">
                            {step.action}
                          </p>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-bold text-[#b15f2c]">
                            -{step.estimatedUnitsSaved} kWh
                          </p>
                          <p className="text-[#8d8d8d]">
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
                    className="rounded-[1rem] border border-[#e6e5e2] bg-[#f1f0ee]/60 p-4 text-sm text-[#111111]"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[#8d8d8d]">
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
            <div className="rounded-[1.5rem] border border-[#e6e5e2] bg-white p-6">
              <h2 className="text-base font-semibold text-[#111111]">
                Was this bill extraction &amp; advice accurate?
              </h2>
              <p className="mt-0.5 text-xs text-[#8d8d8d]">
                Your feedback helps measure real-world AI accuracy.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={savingFeedback}
                  onClick={() => handleFeedback(true)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    bill.feedback?.wasAccurate === true
                      ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                      : "border-[#e6e5e2] bg-white text-[#111111] hover:bg-[#f1f0ee]"
                  }`}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Yes, accurate
                </button>
                <button
                  type="button"
                  disabled={savingFeedback}
                  onClick={() => handleFeedback(false)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    bill.feedback?.wasAccurate === false
                      ? "border-rose-500 bg-rose-50 text-rose-800"
                      : "border-[#e6e5e2] bg-white text-[#111111] hover:bg-[#f1f0ee]"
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
                  className="flex-1 rounded-[0.875rem] border border-[#e6e5e2] bg-[#f1f0ee]/50 px-3.5 py-2 text-sm outline-none focus:bg-white"
                />
              </div>
            </div>

            <p className="text-center text-xs text-[#8d8d8d]">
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
